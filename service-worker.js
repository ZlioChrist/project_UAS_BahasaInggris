self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (error) {
    payload = { title: "Pembaruan pesanan", body: event.data?.text() || "Status pesananmu berubah." };
  }
  event.waitUntil(self.registration.showNotification(payload.title || "Kopi Kenangan", {
    body: payload.body || "Ada pembaruan tentang pesananmu.",
    icon: "assets/img/kopken.webp",
    badge: "assets/img/kopken.webp",
    data: { url: payload.url || "tracking.php" }
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "tracking.php", self.location.origin).href;
  event.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
    const existing = windows.find((client) => client.url === target);
    return existing ? existing.focus() : clients.openWindow(target);
  }));
});
