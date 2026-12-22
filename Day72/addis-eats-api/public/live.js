const log = document.getElementById('log');
const tokenInput = document.getElementById('token');
const orderInput = document.getElementById('orderId');

let socket;

function write(message) {
  log.textContent += '\n' + new Date().toLocaleTimeString() + ' — ' + message;
}

document.getElementById('connect').addEventListener('click', () => {
  if (socket) socket.disconnect();

  const token = tokenInput.value.trim();

  if (!token) {
    write('Enter an access token first.');
    return;
  }

  socket = io('/orders', {
    auth: { token },
    reconnection: true
  });

  socket.on('connect', async () => {
    write('CONNECTED: ' + socket.id);

    const orderId = Number(orderInput.value);

    if (orderId > 0) {
      socket.emit('watchOrder', { orderId }, (response) => {
        write('Watch response: ' + JSON.stringify(response));
      });

      try {
        const response = await fetch('/api/v1/orders/' + orderId, {
          headers: { Authorization: 'Bearer ' + token }
        });

        if (!response.ok) {
          write('Order refresh failed: HTTP ' + response.status);
          return;
        }

        write('ORDER REFRESHED: ' + JSON.stringify(await response.json()));
      } catch (error) {
        write('Order refresh error: ' + error.message);
      }
    }
  });

  socket.on('connect_error', (error) => {
    write('CONNECTION ERROR: ' + error.message);
  });

  socket.on('disconnect', (reason) => {
    write('DISCONNECTED: ' + reason);
  });

  socket.on('order:status', (order) => {
    write('LIVE ORDER UPDATE: ' + JSON.stringify(order));
  });
});

document.getElementById('watch').addEventListener('click', () => {
  if (!socket || !socket.connected) {
    write('Connect first.');
    return;
  }

  const orderId = Number(orderInput.value);

  if (!orderId) {
    write('Enter a valid order ID.');
    return;
  }

  socket.emit('watchOrder', { orderId }, (response) => {
    write('Watch response: ' + JSON.stringify(response));
  });
});
