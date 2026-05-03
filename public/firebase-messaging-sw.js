importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBGkFnnCvHWHDUL4H0XjgLvjIA6LBSO5w4",
  authDomain: "daily-sadhana-report.firebaseapp.com",
  databaseURL: "https://daily-sadhana-report-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "daily-sadhana-report",
  storageBucket: "daily-sadhana-report.firebasestorage.app",
  messagingSenderId: "337349635255",
  appId: "1:337349635255:web:a87d282a31ae9e61a9b132"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const { title, body } = payload.notification;
  self.registration.showNotification(title, {
    body,
    icon: "/logo192.png",
  });
});