//service workers
if('serviceWorker' in navigator){
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/service-worker.js').then(reg => {
        reg.onupdatefound = () => {
          const newWorker = reg.installing;
          newWorker.onstatechange = () => { if (newWorker.state === 'installed' && navigator.serviceWorker.controller) { window.location.reload();  }  };
        };
      });
      
    })
 } 

let deferredPrompt;
document.addEventListener('DOMContentLoaded', () => {const installBtn = document.getElementById('installBtn');
  window.addEventListener('beforeinstallprompt', (e) => {e.preventDefault(); deferredPrompt = e;
    installBtn.style.display = 'block'; // Show the button
    installBtn.addEventListener('click', () => {installBtn.style.display = 'none'; // Directly triggered by user click
      deferredPrompt.prompt();// Show the install prompt

      deferredPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {console.log('User accepted the install prompt');} else {console.log('User dismissed the install prompt');}
        deferredPrompt = null;
      });
    });
  });

  window.addEventListener('appinstalled', () => {console.log('Scanly was installed'); });
})