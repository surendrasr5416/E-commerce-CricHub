const productSection = document.querySelector('#product-section');
const productDetailsPage = document.getElementById('product-detail-root');

const addToCartURL =
    productSection?.dataset.addToCartUrl ||
    productDetailsPage?.dataset.addToCartUrl;

const csrf_token =
    productSection?.dataset.csrfToken ||
    productDetailsPage?.dataset.csrfToken;

const addCartTarget = productDetailsPage || productSection;

if (addCartTarget) {

    addCartTarget.addEventListener('click', async function (event) {

        // ✅ FIX: use closest()
        const increaseBtn = event.target.closest('.increase-qty');
        const decreaseBtn = event.target.closest('.decrease-qty');
        const cartBtn = event.target.closest('.add-to-cart');

        // ---------------------------
        // INCREASE (+)
        // ---------------------------
        if (increaseBtn) {
            const id = increaseBtn.dataset.productId;
            const qtyEl = document.getElementById(`qty-${id}`);

            if (qtyEl) {
                let qty = parseInt(qtyEl.textContent) || 1;
                qtyEl.textContent = qty + 1;
            }
            return;
        }

        // ---------------------------
        // DECREASE (-)
        // ---------------------------
        if (decreaseBtn) {
            const id = decreaseBtn.dataset.productId;
            const qtyEl = document.getElementById(`qty-${id}`);

            if (qtyEl) {
                let qty = parseInt(qtyEl.textContent) || 1;
                if (qty > 1) {
                    qtyEl.textContent = qty - 1;
                }
            }
            return;
        }

        // ---------------------------
        // ADD TO CART
        // ---------------------------
        if (cartBtn) {

            const productId = cartBtn.dataset.productId;
            const qtyEl = document.getElementById(`qty-${productId}`);
            const quantity = qtyEl ? qtyEl.textContent : 1;

            cartBtn.disabled = true;

            try {
                const response = await fetch(addToCartURL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                        'X-CSRFToken': csrf_token
                    },
                    body: `product_id=${productId}&quantity=${quantity}`
                });

                if (!response.ok) {
                    throw new Error('Failed to add to cart');
                }

                const data = await response.json();
                showToast(data.message);

            } catch (error) {
                console.error(error);
                showToast('Something went wrong!', 'danger');
            } finally {
                cartBtn.disabled = false;
            }
        }

    });

} else {
    console.error('No valid add-to-cart container found!');
}


// Toast (same as yours)
function showToast(message, type = 'success') {
    const toastElement = document.querySelector('#cartToast');
    const toastBody = document.querySelector('#cartToastBody');

    if (!toastElement || !toastBody) return;

    toastBody.textContent = message;

    toastElement.classList.remove('text-bg-success', 'text-bg-danger');
    toastElement.classList.add(`text-bg-${type}`);

    const toast = new bootstrap.Toast(toastElement);
    toast.show();
}