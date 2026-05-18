import { useEffect, useRef } from 'react';
import { Platform, View } from 'react-native';
import { WebView } from 'react-native-webview';

type Props = {
  active: boolean;
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (message: string) => void;
  onEnd: () => void;
};

const HTML = `
<!DOCTYPE html>
<html>
<head><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
<body>
<script>
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'error', message: 'Speech recognition not supported' }));
  } else {
    const rec = new SpeechRecognition();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e) => {
      let text = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        text += e.results[i][0].transcript;
      }
      const isFinal = e.results[e.results.length - 1].isFinal;
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'result', text: text.trim(), isFinal }));
    };
    rec.onerror = (e) => {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'error', message: e.error || 'speech-error' }));
    };
    rec.onend = () => {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'end' }));
    };
    rec.start();
  }
</script>
</body>
</html>
`;

export function WebSpeechBridge({ active, onInterim, onFinal, onError, onEnd }: Props) {
  const endedRef = useRef(false);

  useEffect(() => {
    if (!active) endedRef.current = false;
  }, [active]);

  if (!active || Platform.OS === 'web') return null;

  return (
    <View style={{ width: 0, height: 0, opacity: 0 }} pointerEvents="none">
      <WebView
        originWhitelist={['*']}
        source={{ html: HTML }}
        onMessage={(event) => {
          try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === 'result' && data.text) {
              if (data.isFinal) onFinal(data.text);
              else onInterim(data.text);
            } else if (data.type === 'error') {
              onError(data.message || 'Speech failed');
            } else if (data.type === 'end' && !endedRef.current) {
              endedRef.current = true;
              onEnd();
            }
          } catch {
            onError('Invalid speech response');
          }
        }}
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback
      />
    </View>
  );
}
