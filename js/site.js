// Booking form: preselect the voyage from ?voyage=<slug>, then show an
// on-page confirmation on submit. Nothing is sent anywhere.
(function () {
  const form = document.getElementById('booking-form');
  if (!form) return;

  const params = new URLSearchParams(location.search);
  const voyage = params.get('voyage');
  if (voyage && form.voyage.querySelector(`option[value="${CSS.escape(voyage)}"]`)) {
    form.voyage.value = voyage;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = Object.fromEntries(new FormData(form));
    const values = {
      firstName: data.firstName,
      email: data.email,
      voyage: form.voyage.selectedOptions[0].textContent,
      guests: form.guests.selectedOptions[0].textContent,
    };
    console.info('[Atlas demo] Reservation request', data);

    const success = document.getElementById('booking-success');
    success.querySelectorAll('[data-field]').forEach((el) => {
      el.textContent = values[el.dataset.field] || '';
    });
    form.hidden = true;
    success.hidden = false;
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();
