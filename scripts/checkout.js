document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('#payment-form');
  const emailInput = document.querySelector('#email');
  const amountDisplay = document.querySelector('#amount');
  const payButton = document.querySelector('#pay-button');
  const messageEl = document.querySelector('#payment-message');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    messageEl.textContent = "";

    const email = emailInput.value;
    const amountText = amountDisplay.textContent || "$0.00";
    const amount = parseFloat(amountText.replace('$', '')) * 100; // Stripe uses cents

    if (!email || isNaN(amount)) {
      messageEl.textContent = "Please enter a valid email and amount.";
      return;
    }

    try {
      const res = await fetch('/api/payment/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, amount })
      });

      const data = await res.json();

      if (data.success) {
        // Redirect to confirmation page with email in query param
        window.location.href = `/order-confirmation.html?email=${encodeURIComponent(email)}&amount=${amount / 100}`;
      } else {
        messageEl.textContent = `Payment failed: ${data.message}`;
      }
    } catch (err) {
      console.error(err);
      messageEl.textContent = "Payment failed: Server error.";
    }
  });
});
