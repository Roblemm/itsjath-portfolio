// one payment, however many clicks
const tape = document.getElementById('tape'), got = document.getElementById('got'); let clicks = 0;
document.getElementById('pay').addEventListener('click', () => {
  clicks++; tape.querySelector('.hint')?.remove();
  tape.insertAdjacentHTML('afterbegin', clicks === 1 ? '<li class="ok"><span>Payment saved</span><b>PAID</b></li>' : `<li><span>Click ${clicks}, already paid</span><b>BLOCKED</b></li>`);
  while (tape.children.length > 5) tape.lastElementChild.previousElementSibling.remove(); // the real payment stays on the list
  got.textContent = '$5,200';
});
const slim = document.getElementById('slim');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { slim.classList.add('wait'); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { slim.classList.remove('wait'); o.disconnect(); } }, { threshold: .35 }).observe(slim); }
