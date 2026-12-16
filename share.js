// "Share this page": the phone's share sheet when there is one, else copy the link. Nothing is sent anywhere by this page.
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('share');
  const msg = document.getElementById('share-msg');
  const url = 'https://hapnesbitt.github.io/classroom-games/';
  btn.addEventListener('click', async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Classroom games', text: 'Free classroom games: no sign-in, no ads.', url });
        return;
      }
      await navigator.clipboard.writeText(url); // old-ipad-ok: inside try, the catch shows the link
      msg.textContent = 'Link copied. Paste it into an email or Google Classroom.';
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      msg.textContent = 'Copy this link: ' + url;
    }
  });
});
