
export const notificationService = {
  // طلب إذن الإشعارات من المستخدم
  requestPermission: async () => {
    if (!('Notification' in window)) {
      console.log('هذا المتصفح لا يدعم إشعارات النظام.');
      return false;
    }

    if (Notification.permission === 'granted') return true;

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  },

  // إرسال إشعار
  send: (title: string, body: string, icon: string = '/favicon.ico') => {
    if (Notification.permission === 'granted') {
      const options = {
        body,
        icon,
        dir: 'rtl' as NotificationDirection,
        badge: icon,
        vibrate: [200, 100, 200],
      };
      
      const notification = new Notification(title, options);
      
      // تشغيل صوت تنبيه بسيط
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
      audio.play().catch(e => console.log("Audio play failed", e));

      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    }
  }
};
