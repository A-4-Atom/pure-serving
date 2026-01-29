import { usePushNotifications } from "@/hooks/usePushNotifications";
import React, { useEffect, useRef, useState } from "react";
import { BackHandler } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

const Index = () => {
  const { expoPushToken, notification } = usePushNotifications();

  // Optional: Log token for testing
  useEffect(() => {
    if (expoPushToken) {
      console.log("Push token:", expoPushToken.data);
    }
  }, [expoPushToken]);

  // Optional: Handle notification taps
  useEffect(() => {
    if (notification) {
      console.log("Notification received:", notification);
      // Add navigation or other logic here
    }
  }, [notification]);

  const webViewRef = useRef<WebView>(null);
  const [canGoBack, setCanGoBack] = useState(false);

  // JavaScript to inject that overrides link behavior
  const injectedJavaScript = `
    (function() {
      window.open = function(url, target, features) {
        window.location.href = url;
        return window;
      };
      
      // Override all links with target="_blank"
      document.addEventListener('click', function(e) {
        let target = e.target;
        while (target && target.tagName !== 'A') {
          target = target.parentNode;
        }
        if (target && target.tagName === 'A' && target.getAttribute('target') === '_blank') {
          e.preventDefault();
          window.location.href = target.href;
        }
      }, true);
    })();
    true;
  `;

  // Handle Android hardware back button
  useEffect(() => {
    const onBackPress = () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true; // prevent default (exit app)
      }
      return false; // allow default (exit app)
    };

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      onBackPress
    );
    return () => subscription.remove();
  }, [canGoBack]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <WebView
        ref={webViewRef}
        source={{ uri: "https://pureserving.in/" }}
        style={{ flex: 1, width: "100%" }}
        injectedJavaScript={injectedJavaScript}
        onNavigationStateChange={(navState) => setCanGoBack(navState.canGoBack)}
        onShouldStartLoadWithRequest={(request) => {
          // Allow all navigation within the webview
          return true;
        }}
        setSupportMultipleWindows={false}
        javaScriptEnabled={true}
      />
    </SafeAreaView>
  );
};

export default Index;
