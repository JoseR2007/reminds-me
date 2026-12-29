async function exits_note (url) {
  const { hostname, protocol } = new URL(url);
  const { notes } = await chrome.storage.local.get("notes");

  const { notified = [] } = await chrome.storage.session.get("notified");
  if (notified.includes(hostname)) return 0;

  if (!notes || !protocol.startsWith("http")) return 0;
  let count = 0;
  for (const element of notes) {
    if (element.linked_tab === hostname && element.notify) {
      count++;
    }
  }
  return count;
}

chrome.webNavigation.onCompleted.addListener(async (details) => {
  if (details.frameId !== 0) return;

  const { hostname } = new URL(details.url);
  const count = await exits_note(details.url);
  if (count === 0) return;

  chrome.notifications.create({
    type: "basic",
    iconUrl: "../images/remids-me-lg.png", // Icon extension here
    title: "Reminds me",
    message: `You have ${count} notes for ${hostname}`
  });

  const { notified = [] } = await chrome.storage.session.get("notified");
  notified.push(hostname);
  await chrome.storage.session.set({ notified });
});