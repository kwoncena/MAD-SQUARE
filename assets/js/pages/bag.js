/* Bag and checkout. Checkout never asks for card details and saves nothing you type. */
(function () {
  const { esc, price, product, corner, bag, media, inSeason } = window.MSite;
  const main = document.getElementById('bag-main');
  const PAY = [['compliment', 'A sincere compliment'], ['feathers', 'Three pigeon feathers'], ['bench', 'Ten minutes on a park bench']];
  const order = { name: '', corner: '', pay: 'compliment' };

  const total = () => bag.items().reduce((n, i) => n + (bag.linePrice(i) || 0) * i.qty, 0);

  function showBag() {
    const items = bag.items();
    const rows = items.map((i, idx) => {
      const p = product(i.id); const c = corner(p.corner);
      return `<div style="display:flex;gap:20px;align-items:center;padding:20px 0;border-bottom:1px solid var(--line)">
        <a href="product.html?id=${p.id}" style="width:112px;height:112px;border-radius:14px;overflow:hidden;flex:none;display:block">${media(p)}</a>
        <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px">
          <strong>${esc(p.title)}</strong>
          <span class="small muted">${esc([i.size, 'from ' + c.seller.replace(/^The /, 'the '), 'quantity ' + i.qty].filter(Boolean).join(', '))}</span>
          ${inSeason(p) ? '' : '<span class="small" style="color:var(--petal-deep)">Out of season now. It will wait for you.</span>'}
          <button type="button" class="link-btn small" data-remove="${idx}" style="align-self:flex-start">Remove</button>
        </div>
        <span class="serif" style="font-size:24px">${price((bag.linePrice(i) || 0) * i.qty)}</span>
      </div>`;
    }).join('');
    const pickups = [...new Set(items.map((i) => corner(product(i.id).corner).name))];
    main.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:56px;align-items:flex-start">
      <div style="flex:2 1 520px;min-width:0">
        <h1 style="font-size:clamp(44px,5vw,64px);margin-bottom:20px">Your bag</h1>
        ${items.length ? rows : `<div style="padding:24px 0;display:flex;flex-direction:column;gap:16px;align-items:flex-start"><p class="lead">Your bag is empty. The park is still full.</p><a class="btn btn-primary" href="shop.html">Browse all listings</a></div>`}
      </div>
      <aside style="flex:1 1 320px;min-width:0;background:var(--fog);border-radius:22px;padding:32px;display:flex;flex-direction:column;gap:14px">
        <span class="serif" style="font-size:28px">Summary</span>
        <div style="display:flex;justify-content:space-between"><span>Subtotal</span><span>${price(total())}</span></div>
        <div style="display:flex;justify-content:space-between"><span>Pickup in the park</span><span>Free</span></div>
        <div style="display:flex;justify-content:space-between;font-weight:600;font-size:18px;padding-top:14px;border-top:1px solid #C9D3CB"><span>Total</span><span>${price(total())}</span></div>
        <button type="button" class="btn btn-primary" id="to-checkout" ${items.length ? '' : 'disabled'}>Check out</button>
        <a class="small" href="shipping.html" style="text-align:center">How pickup works</a>
      </aside>
    </div>`;
    main.querySelectorAll('[data-remove]').forEach((b) => b.addEventListener('click', () => { bag.remove(Number(b.dataset.remove)); showBag(); }));
    const go = document.getElementById('to-checkout');
    if (go) go.addEventListener('click', () => showCheckout(pickups));
  }

  function showCheckout(pickups) {
    main.innerHTML = `<form id="checkout" style="max-width:640px;display:flex;flex-direction:column;gap:26px" novalidate>
      <h1 style="font-size:clamp(44px,5vw,64px)">Check out</h1>
      <p style="margin:0;background:var(--fog);border-radius:14px;padding:16px 18px;color:var(--ink-soft)">Mad Square doesn't take cards, and nothing you type here is saved.</p>
      <label class="field">Name for your receipt<input type="text" id="name" autocomplete="off" placeholder="Anything you like"></label>
      <label class="field">Pickup corner<select id="corner">${pickups.concat(['Oval Lawn', 'Dog Run', 'The Fountain', 'Shake Shack'].filter((x) => !pickups.includes(x))).map((x) => `<option>${esc(x)}</option>`).join('')}</select></label>
      <fieldset style="border:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px"><legend style="font-weight:600;font-size:15px;margin-bottom:10px">Pay with</legend>
        ${PAY.map(([k, label], i) => `<label style="display:flex;align-items:center;gap:14px;min-height:56px;padding:0 18px;border-radius:12px;border:1px solid #C9D3CB;cursor:pointer"><input type="radio" name="pay" value="${k}" ${i === 0 ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--green)">${label}</label>`).join('')}
      </fieldset>
      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <button type="submit" class="btn btn-primary" style="flex:2 1 220px">Place order, ${price(total())}</button>
        <button type="button" class="btn btn-outline" id="back" style="flex:1 1 140px">Back to bag</button>
      </div>
    </form>`;
    document.getElementById('back').addEventListener('click', showBag);
    document.getElementById('checkout').addEventListener('submit', (e) => {
      e.preventDefault();
      order.name = document.getElementById('name').value.trim() || 'A park regular';
      order.corner = document.getElementById('corner').value;
      order.pay = (main.querySelector('input[name="pay"]:checked') || {}).value || 'compliment';
      const amount = total();
      bag.clear();
      showDone(amount);
    });
    document.getElementById('name').focus();
  }

  function showDone(amount) {
    const pay = PAY.find(([k]) => k === order.pay)[1];
    main.innerHTML = `<div style="max-width:720px;display:flex;flex-direction:column;gap:24px">
      ${window.MSite.markSVG('#F5C6D6', '#FFFFFF', 44)}
      <h1 style="font-size:clamp(52px,6vw,72px)" tabindex="-1" id="done-title">Order placed.</h1>
      <p class="lead" style="font-size:20px">Your order is waiting at your pickup corner. It has been there the whole time.</p>
      <div style="background:var(--fog);border-radius:20px;padding:28px;display:flex;flex-direction:column;gap:10px">
        <div style="display:flex;justify-content:space-between;gap:16px"><span>Receipt for</span><strong>${esc(order.name)}</strong></div>
        <div style="display:flex;justify-content:space-between;gap:16px"><span>Paid with</span><strong>${esc(pay)}</strong></div>
        <div style="display:flex;justify-content:space-between;gap:16px"><span>Pick up at</span><strong>${esc(order.corner)}</strong></div>
        <div style="display:flex;justify-content:space-between;gap:16px;padding-top:10px;border-top:1px solid #C9D3CB"><span>Total</span><strong>${price(amount)}</strong></div>
      </div>
      <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-primary" href="shop.html">Keep shopping</a><a class="btn btn-outline" href="sound-map.html">Walk the sound map</a></div>
    </div>`;
    document.getElementById('done-title').focus();
  }

  showBag();
})();
