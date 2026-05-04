/**
 * DEVIL'S DEN - THE MASTERPIECE SCRIPT
 * 100% Functional & Standardized Implementation
 */

document.addEventListener('DOMContentLoaded', () => {

    // --------------------------------------------------------------------------
    // 1. ASSET INITIALIZATION
    // --------------------------------------------------------------------------
    const refreshIcons = () => {
        if (window.lucide) lucide.createIcons();
    };
    refreshIcons();

    // Check Auth State
    const user = JSON.parse(localStorage.getItem('user'));
    const joinBtn = document.getElementById('joinBtn');
    const userDisplay = document.getElementById('userDisplay');
    const userNameEl = document.getElementById('userName');
    const logoutBtn = document.getElementById('logoutBtn');

    if (user) {
        if (joinBtn) joinBtn.style.display = 'none';
        if (userDisplay) userDisplay.style.display = 'flex';
        if (userNameEl) userNameEl.innerText = user.fullname || user.name || 'USER';
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('user');
            window.location.reload();
        });
        logoutBtn.addEventListener('mouseover', () => logoutBtn.style.color = '#fff');
        logoutBtn.addEventListener('mouseout', () => logoutBtn.style.color = 'rgba(255,255,255,0.4)');
    }

    // Toast Notification System
    const showToast = (message, type = 'success') => {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `<span>${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => toast.classList.add('active'), 10);
        setTimeout(() => {
            toast.classList.remove('active');
            setTimeout(() => toast.remove(), 500);
        }, 3000);
    };


    // --------------------------------------------------------------------------
    // 1.5 COLLECTION FILTERING LOGIC
    // --------------------------------------------------------------------------
    const filterBtns = document.querySelectorAll('.collection-tabs button');
    const products = document.querySelectorAll('.lux-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Toggle active class
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;

            products.forEach(p => {
                p.classList.remove('reveal'); // Reset reveal for animation
                if (filter === 'all' || p.dataset.category === filter) {
                    p.classList.remove('hidden');
                    setTimeout(() => p.classList.add('reveal', 'active'), 10);
                } else {
                    p.classList.add('hidden');
                }
            });
        });
    });

    // --------------------------------------------------------------------------
    // 2. REVEAL SYSTEM (INTERSECTION OBSERVER)
    // --------------------------------------------------------------------------
    const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    // --------------------------------------------------------------------------
    // 3. 3D PERSPECTIVE ENGINE (MOUSE FOLLOW)
    // --------------------------------------------------------------------------
    const heroImg = document.getElementById('hero3DImg');
    const heroWrap = document.querySelector('.hero-image-wrap');

    window.addEventListener('mousemove', (e) => {
        if (!heroImg || heroImg.classList.contains('spin-360')) return;
        
        const x = (window.innerWidth / 2 - e.pageX) / 40;
        const y = (window.innerHeight / 2 - e.pageY) / 40;
        
        heroImg.style.transform = `rotateX(${y}deg) rotateY(${-x}deg) translateX(${x*2}px) translateY(${y*2}px)`;
        
        // Parallax for the large background text
        const bgText = document.querySelector('.hero-large-text');
        if (bgText) {
            bgText.style.left = `calc(50% + ${x * 3}px)`;
            bgText.style.top = `calc(50% + ${y * 3}px)`;
        }
    });


    // Sticky Navbar Logic
    const topNav = document.querySelector('.top-nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            topNav.classList.add('scrolled');
        } else {
            topNav.classList.remove('scrolled');
        }
    });

    // --------------------------------------------------------------------------
    // 4. PERSISTENT CART LOGIC (REFACTORED FOR NEW IDs)
    // --------------------------------------------------------------------------
    let cart = JSON.parse(localStorage.getItem('master_cart') || '[]');
    const cartDrawer = document.getElementById('cartDrawer');
    const openCart = document.getElementById('openCart');
    const closeCart = document.getElementById('closeCart');
    const cartCountEl = document.getElementById('cartCount');
    const cartItemsList = document.getElementById('cartItems');
    const cartTotalEl = document.getElementById('cartTotal');
    const progressBar = document.getElementById('progressBar');
    const shippingNudge = document.getElementById('shippingNudge');
    const cartOverlay = document.getElementById('cartOverlay');

    const FREE_SHIP_THRESHOLD = 999;


    const updateCartUI = () => {

        if (cart.length === 0) {
            cartItemsList.innerHTML = `
                <div class="empty-cart-state" style="padding: 100px 20px; text-align: center;">
                    <i data-lucide="shopping-cart" style="width: 48px; height: 48px; opacity: 0.2"></i>
                    <p style="margin-top:20px; font-weight:900;">YOUR BAG IS EMPTY</p>
                </div>
            `;
            if (cartTotalEl) cartTotalEl.innerText = '₹0';
            if (cartCountEl) cartCountEl.innerText = '0';
            if (progressBar) progressBar.style.width = '0%';
        } else {
            cartItemsList.innerHTML = '';
            let total = 0;
            let count = 0;

            cart.forEach((item, index) => {
                total += item.price * item.quantity;
                count += item.quantity;

                const itemDiv = document.createElement('div');
                itemDiv.className = 'cart-item';

                itemDiv.innerHTML = `
                    <div class="cart-item-img" style="background-image: url('${item.img}');"></div>
                    <div class="cart-item-info">
                        <div class="cart-item-head">
                            <h4>${item.name}</h4>
                            <button class="remove-btn" data-index="${index}" style="background:none; border:none; padding:0; cursor:pointer;">
                                <i data-lucide="trash-2" style="width: 16px;"></i>
                            </button>
                        </div>
                        <p class="cart-item-price">₹${item.price}</p>
                        <div class="qty-ctrl">
                            <div class="qty-btn dec" data-index="${index}">-</div>
                            <div class="qty-val">${item.quantity}</div>
                            <div class="qty-btn inc" data-index="${index}">+</div>
                        </div>
                    </div>
                `;
                cartItemsList.appendChild(itemDiv);
            });

            if (cartTotalEl) cartTotalEl.innerText = `₹${total}`;
            if (cartCountEl) cartCountEl.innerText = count;

            const progress = Math.min((total / FREE_SHIP_THRESHOLD) * 100, 100);
            if (progressBar) progressBar.style.width = `${progress}%`;
            const remain = Math.max(FREE_SHIP_THRESHOLD - total, 0);
            
            if (shippingNudge) {
                const nudgeText = shippingNudge.querySelector('p');
                if (nudgeText) {
                    if (remain <= 0) {
                        nudgeText.innerHTML = "CONGRATS! YOU GET <span>FREE SHIPPING</span>";
                    } else {
                        nudgeText.innerHTML = `Spend <span>₹${remain}</span> more for FREE SHIPPING`;
                    }
                }
            }
        }

        // Persistent save
        localStorage.setItem('master_cart', JSON.stringify(cart));
        
        // Refresh icons for dynamic items
        if (window.lucide) {
            lucide.createIcons();
        }
    };

    // Global Interaction Delegation
    document.addEventListener('click', (e) => {
        // Quantity Controls
        if (e.target.closest('.qty-btn')) {
            const btn = e.target.closest('.qty-btn');
            const idx = parseInt(btn.dataset.index);
            if (btn.classList.contains('inc')) cart[idx].quantity += 1;
            else if (cart[idx].quantity > 1) cart[idx].quantity -= 1;
            updateCartUI();
            return;
        }

        // Remove Item
        if (e.target.closest('.remove-btn')) {
            const idx = parseInt(e.target.closest('.remove-btn').dataset.index);
            cart.splice(idx, 1);
            updateCartUI();
            return;
        }

        // Size Selection Interaction (Rebel Grid)
        if (e.target.closest('.size-circles span')) {
            const spans = e.target.parentElement.querySelectorAll('span');
            spans.forEach(s => s.classList.remove('active'));
            e.target.classList.add('active');
            return;
        }

        // Add to Cart / Buy Now Logic (Unified)
        const addBtn = e.target.closest('.btn-add-cart') || e.target.closest('.add-to-cart-btn');
        const buyBtn = e.target.closest('.buy-now-btn');
        const targetBtn = addBtn || buyBtn;

        if (targetBtn) {
            // If it's a buyBtn, we might need to get data from the sibling addBtn if data attrs are missing
            const dataSrc = buyBtn ? (buyBtn.parentElement.querySelector('.add-to-cart-btn') || buyBtn) : addBtn;
            
            const id = dataSrc.dataset.id;
            const name = dataSrc.dataset.name;
            const price = parseFloat(dataSrc.dataset.price);
            const img = dataSrc.dataset.img;
            
            const card = targetBtn.closest('.rebel-card') || targetBtn.closest('.qv-info-side');
            const sizeInput = card?.querySelector('input[type="radio"]:checked');
            const size = sizeInput ? sizeInput.value : null;

            if (!size && card?.querySelector('input[type="radio"]')) {
                showToast("PLEASE SELECT A SIZE");
                return;
            }

            const existing = cart.find(i => i.id === id && i.size === size);
            if (existing) {
                existing.quantity += 1;
            } else {
                cart.push({ id, name, price, img, quantity: 1, size });
            }

            updateCartUI();
            
            if (buyBtn) {
                // Buy Now: Go straight to checkout
                if (checkoutOverlay) {
                    let total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
                    const finalTotalEl = document.getElementById('final-total');
                    if (finalTotalEl) finalTotalEl.innerText = `₹${total}`;
                    checkoutOverlay.classList.add('active');
                }
                if (quickViewModal) quickViewModal.classList.remove('active');
            } else {
                // Add to Cart: Show drawer
                const openCartBtn = document.getElementById('openCart');
                if (openCartBtn) {
                    openCartBtn.style.transform = 'scale(1.2)';
                    setTimeout(() => openCartBtn.style.transform = '', 300);
                }
                if (cartDrawer) cartDrawer.classList.add('active');
                if (cartOverlay) cartOverlay.classList.add('active');
                if (quickViewModal) quickViewModal.classList.remove('active');
                showToast("ITEM ADDED TO BAG");
            }
        }
    });



    if (openCart) {
        openCart.addEventListener('click', () => {
            if (cartDrawer) cartDrawer.classList.add('active');
            if (cartOverlay) cartOverlay.classList.add('active');
        });
    }

    const closeCartFunc = () => {
        if (cartDrawer) cartDrawer.classList.remove('active');
        if (cartOverlay) cartOverlay.classList.remove('active');
    };

    if (closeCart) closeCart.addEventListener('click', closeCartFunc);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCartFunc);

    // --------------------------------------------------------------------------
    // 4.5 CATEGORY FILTER & HIDE/SHOW LOGIC
    // --------------------------------------------------------------------------
    const productSections = document.querySelectorAll('.section-rebel');
    const showCategory = (targetId) => {
        const targetSec = document.getElementById(targetId);
        if (!targetSec) return;
        productSections.forEach(sec => {
            sec.style.display = 'none';
            sec.style.opacity = '0';
        });
        targetSec.style.display = 'block';
        setTimeout(() => {
            targetSec.style.opacity = '1';
            targetSec.style.transform = 'translateY(0)';
            if (window.lucide) lucide.createIcons();
            document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
        }, 50);
        targetSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    // Show T-Shirts by default
    showCategory('tshirts');

    document.querySelectorAll('.cat-card').forEach(card => {
        card.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = card.querySelector('a').getAttribute('href').replace('#', '');
            showCategory(targetId);
        });
    });

    // Also support nav links
    document.querySelectorAll('.nav-links-wrap a').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href.startsWith('#') && href.length > 1) {
                const targetId = href.replace('#', '');
                const targetSec = document.getElementById(targetId);
                if (targetSec && targetSec.classList.contains('section-rebel')) {
                    e.preventDefault();
                    showCategory(targetId);
                }
            }
        });
    });

    // Custom Studio Integration
    document.addEventListener('addCustomToCart', (e) => {
        const item = e.detail;
        cart.push({ 
            id: item.id, 
            name: item.name, 
            price: item.price, 
            img: item.img, 
            quantity: 1 
        });
        updateCartUI();
        if (cartDrawer) cartDrawer.classList.add('active');
        if (cartOverlay) cartOverlay.classList.add('active');
        showToast("CUSTOM DESIGN ADDED!");
    });

    // --------------------------------------------------------------------------
    // 5. SECURE CHECKOUT FLOW (MULTI-STEP MODAL)
    // --------------------------------------------------------------------------
    const bookingModal = document.getElementById('bookingModal');
    const fullOrderBtn = document.getElementById('fullOrderBtn');
    const modalClose = document.getElementById('modalClose');
    const checkoutStep1 = document.getElementById('checkoutStep1');
    const checkoutStep2 = document.getElementById('checkoutStep2');
    const checkoutStep3 = document.getElementById('checkoutStep3');
    const stepIndicator1 = document.getElementById('stepIndicator1');
    const stepIndicator2 = document.getElementById('stepIndicator2');
    const stepIndicator3 = document.getElementById('stepIndicator3');

    // Reset Modal State
    const resetModal = () => {
        if (checkoutStep1) checkoutStep1.style.display = 'block';
        if (checkoutStep2) checkoutStep2.style.display = 'none';
        if (checkoutStep3) checkoutStep3.style.display = 'none';
        if (stepIndicator1) stepIndicator1.classList.add('active');
        if (stepIndicator2) stepIndicator2.classList.remove('active');
        if (stepIndicator3) stepIndicator3.classList.remove('active');
    };

    if (fullOrderBtn) {
        fullOrderBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                alert("Please add items to your cart first.");
                return;
            }
            if (bookingModal) {
                resetModal();
                bookingModal.style.display = 'flex';
                if (cartDrawer) cartDrawer.classList.remove('active');
                if (cartOverlay) cartOverlay.classList.remove('active');
                if (window.lucide) lucide.createIcons();
            }
        });
    }

    if (modalClose && bookingModal) {
        modalClose.addEventListener('click', () => {
            bookingModal.style.display = 'none';
        });
    }

    // Step 1 -> Step 2
    const methodCards = document.querySelectorAll('.method-card');
    methodCards.forEach(card => {
        card.addEventListener('click', () => {
            methodCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
        });
    });

    const goToStep2 = document.getElementById('goToStep2');
    if (goToStep2) {
        goToStep2.addEventListener('click', () => {
            if (checkoutStep1) checkoutStep1.style.display = 'none';
            if (checkoutStep2) checkoutStep2.style.display = 'block';
            if (stepIndicator2) stepIndicator2.classList.add('active');
            if (window.lucide) lucide.createIcons();
        });
    }

    // Step 2 -> Step 1
    const backToStep1 = document.getElementById('backToStep1');
    if (backToStep1) {
        backToStep1.addEventListener('click', () => {
            if (checkoutStep1) checkoutStep1.style.display = 'block';
            if (checkoutStep2) checkoutStep2.style.display = 'none';
            if (stepIndicator2) stepIndicator2.classList.remove('active');
        });
    }

    // Final Submit (Step 2 -> Step 3)
    const finalSubmitBtn = document.getElementById('finalSubmitBtn');
    if (finalSubmitBtn) {
        finalSubmitBtn.addEventListener('click', () => {
            const name = document.getElementById('orderName').value;
            const phone = document.getElementById('orderPhone').value;
            const email = document.getElementById('orderEmail').value;
            const address = document.getElementById('orderAddress').value;

            if (!name || !phone || !email || !address) {
                alert("Please fill all required shipping details.");
                return;
            }

            finalSubmitBtn.innerHTML = '<i class="spinner"></i> PROCESSING...';
            finalSubmitBtn.disabled = true;
            
            setTimeout(() => {
                const orderId = `ELITE-${Math.floor(Math.random() * 90000) + 10000}`;
                if (checkoutStep2) checkoutStep2.style.display = 'none';
                if (checkoutStep3) checkoutStep3.style.display = 'block';
                if (stepIndicator3) stepIndicator3.classList.add('active');
                
                const orderIdDisplay = document.getElementById('orderIdDisplay');
                if (orderIdDisplay) orderIdDisplay.innerText = `Ref ID: ${orderId}`;
                
                // Clear cart
                cart = [];
                updateCartUI();
                if (window.lucide) lucide.createIcons();
                finalSubmitBtn.innerHTML = 'CONFIRM PAYMENT';
                finalSubmitBtn.disabled = false;
            }, 2500);
        });
    }

    const cancelCheckout = document.getElementById('cancelCheckout');
    if (cancelCheckout) {
        cancelCheckout.addEventListener('click', () => {
            if (bookingModal) bookingModal.style.display = 'none';
        });
    }

    // --------------------------------------------------------------------------
    // 6. INITIALIZATION
    // --------------------------------------------------------------------------
    updateCartUI();

    // --------------------------------------------------------------------------
    // 7. DEAL OF THE DAY COUNTDOWN (TEELABS PORTED)
    // --------------------------------------------------------------------------
    const dealEndDate = new Date();
    dealEndDate.setDate(dealEndDate.getDate() + 3); // 3 days from now

    function updateCountdown() {
        const now = new Date().getTime();
        const distance = dealEndDate.getTime() - now;

        const cdDays = document.getElementById('cd-days');
        const cdHours = document.getElementById('cd-hours');
        const cdMinutes = document.getElementById('cd-minutes');
        const cdSeconds = document.getElementById('cd-seconds');
        const countdownContainer = document.getElementById('dealCountdown');

        if (distance < 0) {
            if (countdownContainer) {
                countdownContainer.innerHTML = '<div class="countdown-item"><span class="countdown-digits">OFFER</span><span class="countdown-label">EXPIRED</span></div>';
            }
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        if (cdDays) cdDays.innerText = days < 10 ? '0' + days : days;
        if (cdHours) cdHours.innerText = hours < 10 ? '0' + hours : hours;
        if (cdMinutes) cdMinutes.innerText = minutes < 10 ? '0' + minutes : minutes;
        if (cdSeconds) cdSeconds.innerText = seconds < 10 ? '0' + seconds : seconds;
    }

    if (document.getElementById('dealCountdown')) {
        setInterval(updateCountdown, 1000);
        updateCountdown();
    }

    // --------------------------------------------------------------------------
    // 8. TEELABS PORTED FUNCTIONALITIES (Preloader, Menu, Carousel)
    // --------------------------------------------------------------------------
    
    // Mobile Menu
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
    const mobileMenuClose = document.getElementById('mobileMenuClose');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    if (mobileMenuToggle && mobileMenuOverlay) {
        mobileMenuToggle.addEventListener('click', () => {
            mobileMenuOverlay.classList.add('active');
        });
        mobileMenuClose.addEventListener('click', () => {
            mobileMenuOverlay.classList.remove('active');
        });
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenuOverlay.classList.remove('active');
            });
        });
    }

    // Product Carousel (Draggable Slider like Slick)
    const sliders = document.querySelectorAll('.rebel-grid');
    sliders.forEach(slider => {
        let isDown = false;
        let startX;
        let scrollLeft;
        let autoSlideTimer;

        const startAutoSlide = () => {
            autoSlideTimer = setInterval(() => {
                if (isDown) return;
                const cardWidth = 330; // 300px card + 30px gap
                const maxScroll = slider.scrollWidth - slider.clientWidth;
                
                if (slider.scrollLeft >= maxScroll - 10) {
                    slider.scrollTo({ left: 0, behavior: 'smooth' });
                } else {
                    slider.scrollBy({ left: cardWidth, behavior: 'smooth' });
                }
            }, 4000); // Auto-slide every 4 seconds
        };

        const stopAutoSlide = () => clearInterval(autoSlideTimer);

        slider.addEventListener('mousedown', (e) => {
            isDown = true;
            slider.style.cursor = 'grabbing';
            startX = e.pageX - slider.offsetLeft;
            scrollLeft = slider.scrollLeft;
            stopAutoSlide();
        });
        slider.addEventListener('mouseleave', () => {
            isDown = false;
            slider.style.cursor = 'default';
            startAutoSlide();
        });
        slider.addEventListener('mouseup', () => {
            isDown = false;
            slider.style.cursor = 'default';
            startAutoSlide();
        });
        slider.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - slider.offsetLeft;
            const walk = (x - startX) * 2; // scroll-fast
            slider.scrollLeft = scrollLeft - walk;
        });

        // Initialize Auto Slide
        startAutoSlide();
    });


    // 9. SEARCH & BACK TO TOP (TEELABS PORTED)
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        });
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    const openSearchBtn = document.getElementById('openSearchBtn');
    const searchOverlay = document.getElementById('searchOverlay');
    const searchClose = document.getElementById('searchClose');
    const searchInput = document.getElementById('searchInput');

    if (openSearchBtn && searchOverlay) {
        openSearchBtn.addEventListener('click', () => {
            searchOverlay.classList.add('active');
            setTimeout(() => {
                if (searchInput) searchInput.focus();
            }, 500);
        });
    }
    if (searchClose && searchOverlay) {
        searchClose.addEventListener('click', () => {
            searchOverlay.classList.remove('active');
        });
    }

    // 10. SECRET ADMIN ACCESS
    const logo = document.querySelector('.logo-main');
    const adminLink = document.getElementById('admin-link');
    let logoClicks = 0;
    if (logo && adminLink) {
        logo.addEventListener('click', () => {
            logoClicks++;
            if (logoClicks === 5) {
                adminLink.style.display = 'block';
                showToast("ADMIN ACCESS REVEALED", "success");
            }
        });
    }

    // 11. WISHLIST SYSTEM
    let wishlist = JSON.parse(localStorage.getItem('devilsWishlist')) || [];
    const wishlistIcon = document.getElementById('wishlist-icon');
    const wishlistDrawer = document.getElementById('wishlistDrawer');
    const closeWishlist = document.getElementById('closeWishlist');

    const updateWishlistUI = () => {
        const container = document.getElementById('wishlistItems');
        const count = document.getElementById('wishlist-count');
        if (!container) return;

        if (wishlist.length === 0) {
            container.innerHTML = `<div style="text-align: center; padding: 50px 20px; color: #888;"><p>Your wishlist is empty.</p></div>`;
            if (count) count.style.display = 'none';
        } else {
            container.innerHTML = wishlist.map(item => `
                <div class="wishlist-item" style="display: flex; gap: 15px; padding: 20px 0; border-bottom: 1px solid rgba(255,255,255,0.05); align-items: center;">
                    <img src="${item.img}" style="width: 70px; height: 70px; object-fit: cover; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1);">
                    <div style="flex: 1;">
                        <h4 style="font-size: 0.85rem; margin-bottom: 5px; color: #fff; font-weight: 700;">${item.name}</h4>
                        <p style="font-weight: 900; color: var(--primary); font-size: 0.9rem;">₹${item.price}</p>
                    </div>
                    <button onclick="removeFromWishlist('${item.id}')" style="background: rgba(212, 27, 27, 0.1); border: none; color: var(--primary); width: 35px; height: 35px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: 0.3s;">
                        <i data-lucide="trash-2" style="width: 16px;"></i>
                    </button>
                </div>
            `).join('');
            if (count) {
                count.style.display = 'flex';
                count.innerText = wishlist.length;
            }
        }

        // Update all wishlist buttons on the grid
        document.querySelectorAll('.wishlist-btn').forEach(btn => {
            const card = btn.closest('.rebel-card');
            if (card) {
                const addBtn = card.querySelector('.add-to-cart-btn');
                if (addBtn) {
                    if (wishlist.find(i => i.id === addBtn.dataset.id)) {
                        btn.classList.add('active');
                    } else {
                        btn.classList.remove('active');
                    }
                }
            }
        });

        // Only refresh icons for the drawer if needed
        if (container && typeof lucide !== 'undefined') {
            lucide.createIcons({
                attrs: {
                    'class': 'lucide-icon'
                },
                nameAttr: 'data-lucide',
                node: container
            });
        }
    };

    window.removeFromWishlist = (id) => {
        wishlist = wishlist.filter(item => item.id !== id);
        localStorage.setItem('devilsWishlist', JSON.stringify(wishlist));
        updateWishlistUI();
    };

    document.addEventListener('click', (e) => {
        const wishlistBtn = e.target.closest('.wishlist-btn');
        if (wishlistBtn) {
            const card = wishlistBtn.closest('.rebel-card');
            const addBtn = card.querySelector('.add-to-cart-btn');
            const id = addBtn.dataset.id;
            const name = card.querySelector('h3').innerText;
            const price = card.querySelector('.rebel-price').innerText.replace('₹', '').replace(',', '');
            const img = addBtn.dataset.img;

            if (wishlist.find(i => i.id === id)) {
                wishlist = wishlist.filter(i => i.id !== id);
                showToast("REMOVED FROM FAVORITES", "info");
            } else {
                wishlist.push({ id, name, price, img });
                showToast("ADDED TO FAVORITES", "success");
            }
            localStorage.setItem('devilsWishlist', JSON.stringify(wishlist));
            updateWishlistUI();
        }
    });

    if (wishlistIcon && wishlistDrawer) {
        wishlistIcon.addEventListener('click', () => {
            wishlistDrawer.style.right = '0';
            updateWishlistUI();
        });
    }
    if (closeWishlist) closeWishlist.addEventListener('click', () => wishlistDrawer.style.right = '-500px');

    // Initial call
    updateWishlistUI();

    // 12. ADVANCED SEARCH
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const results = document.getElementById('searchResults');
            if (!results) return;
            const cards = Array.from(document.querySelectorAll('.rebel-card'));
            const matches = cards.filter(c => c.querySelector('h3').innerText.toLowerCase().includes(query));
            results.innerHTML = query.length < 2 ? '' : matches.map(m => `
                <div class="search-result-card" style="background: rgba(255,255,255,0.05); padding: 15px; border-radius: 15px; display: flex; gap: 15px; align-items: center; border: 1px solid rgba(255,255,255,0.1); cursor: pointer; transition: 0.3s;">
                    <img src="${m.querySelector('img').src}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;">
                    <div style="flex: 1; text-align: left;">
                        <h4 style="color: #fff; font-size: 0.9rem; margin-bottom: 5px;">${m.querySelector('h3').innerText}</h4>
                        <p style="color: var(--primary); font-weight: 700;">${m.querySelector('.rebel-price').innerText}</p>
                    </div>
                    <i data-lucide="chevron-right" style="color: #666; width: 16px;"></i>
                </div>
            `).join('');
            if (window.lucide) lucide.createIcons();
        });
    }

    // 13. LIVE ADMIN UPDATES (Simulation for "Proper" Feel)
    const liveVisitors = document.getElementById('liveVisitorCount');
    if (liveVisitors) {
        setInterval(() => {
            const current = parseInt(liveVisitors.innerText);
            const change = Math.floor(Math.random() * 5) - 2; // -2 to +2
            liveVisitors.innerText = Math.max(12, current + change);
        }, 5000);
    }

    // 14. ADMIN TAB SWITCHING
    const adminTabBtns = document.querySelectorAll('.admin-tab');
    const adminTabContents = document.querySelectorAll('.admin-tab-content');
    adminTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = `${btn.dataset.tab}-tab`;
            adminTabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            adminTabContents.forEach(content => {
                if (content.id === tabId) {
                    content.style.display = 'block';
                } else {
                    content.style.display = 'none';
                }
            });
        });
    });

    // 15. BACK TO STORE BTN
    const backToStoreBtn = document.getElementById('backToStoreBtn');
    if (backToStoreBtn) {
        backToStoreBtn.addEventListener('click', () => {
            document.getElementById('admin').style.display = 'none';
            document.querySelectorAll('.hero-section, .rebel-showcase, .collection-grid, .marquee-section, footer').forEach(el => el.style.display = 'block');
            window.scrollTo(0, 0);
        });
    }

    const adminLinkFinal = document.getElementById('admin-link');
    if (adminLinkFinal) {
        adminLinkFinal.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.hero-section, .rebel-showcase, .collection-grid, .marquee-section, footer').forEach(el => el.style.display = 'none');
            document.getElementById('admin').style.display = 'block';
            window.scrollTo(0, 0);
        });
    }


    // 16. QUICK VIEW LOGIC
    const quickViewModal = document.getElementById('quickViewModal');
    const closeQuickView = document.getElementById('closeQuickView');
    const qvName = document.getElementById('qv-name');
    const qvPrice = document.getElementById('qv-price');
    const qvImg = document.getElementById('qv-img');
    const qvAddBtn = document.getElementById('qv-add-btn');

    document.querySelectorAll('.rebel-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('.add-to-cart-btn') || e.target.closest('.wishlist-btn') || e.target.closest('.buy-now-btn') || e.target.closest('.size-selection')) return;
            
            const name = card.querySelector('h3').innerText;
            const price = card.querySelector('.rebel-price').innerText;
            const img = card.querySelector('img').src;
            
            qvName.innerText = name;
            qvPrice.innerText = price;
            qvImg.src = img;
            
            qvAddBtn.dataset.id = card.querySelector('.add-to-cart-btn').dataset.id;
            qvAddBtn.dataset.name = name;
            qvAddBtn.dataset.price = price.replace('₹', '');
            qvAddBtn.dataset.img = img;
            
            quickViewModal.classList.add('active');
        });
    });

    if (closeQuickView) {
        closeQuickView.addEventListener('click', () => quickViewModal.classList.remove('active'));
    }
    if (qvAddBtn) {
        qvAddBtn.addEventListener('click', () => {
            const sizeInput = document.querySelector('input[name="qv-size"]:checked');
            if (!sizeInput) {
                showToast("PLEASE SELECT A SIZE");
                return;
            }
            
            const id = qvAddBtn.dataset.id;
            const name = qvAddBtn.dataset.name;
            const price = parseFloat(qvAddBtn.dataset.price);
            const img = qvAddBtn.dataset.img;
            const size = sizeInput.value;

            const existing = cart.find(i => i.id === id && i.size === size);
            if (existing) {
                existing.quantity += 1;
            } else {
                cart.push({ id, name, price, img, quantity: 1, size });
            }

            updateCartUI();
            quickViewModal.classList.remove('active');
            if (cartDrawer) cartDrawer.classList.add('active');
            if (cartOverlay) cartOverlay.classList.add('active');
            showToast("ITEM ADDED TO BAG");
            
            // Reset qv sizes
            document.querySelectorAll('input[name="qv-size"]').forEach(r => r.checked = false);
        });
    }

    // 17. CHECKOUT LOGIC
    const checkoutOverlay = document.getElementById('checkoutOverlay');
    const closeCheckout = document.getElementById('closeCheckout');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const nextToPayment = document.getElementById('nextToPayment');
    const completeOrder = document.getElementById('completeOrder');
    const finalTotal = document.getElementById('final-total');

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                showToast("BAG IS EMPTY");
                return;
            }
            let total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
            finalTotal.innerText = `₹${total}`;
            if (cartDrawer) cartDrawer.classList.remove('active');
            if (cartOverlay) cartOverlay.classList.remove('active');
            checkoutOverlay.classList.add('active');
        });
    }

    if (nextToPayment) {
        nextToPayment.addEventListener('click', () => {
            document.getElementById('checkout-step-1').style.display = 'none';
            document.getElementById('checkout-step-2').style.display = 'block';
        });
    }

    if (completeOrder) {
        completeOrder.addEventListener('click', () => {
            showToast("ORDER PLACED SUCCESSFULLY!", "success");
            cart = [];
            localStorage.removeItem('master_cart');
            updateCartUI();
            checkoutOverlay.classList.remove('active');
            
            // Show Success Confetti Simulation
            document.body.insertAdjacentHTML('beforeend', '<div id="success-overlay" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(255,255,255,0.9); z-index:99999; display:flex; align-items:center; justify-content:center; flex-direction:column;"><h1 style="font-family:Syncopate;">THANK YOU!</h1><p>YOUR ORDER HAS BEEN ARCHIVED.</p></div>');
            setTimeout(() => document.getElementById('success-overlay').remove(), 3000);
        });
    }

    if (closeCheckout) {
        closeCheckout.addEventListener('click', () => {
            checkoutOverlay.classList.remove('active');
            document.getElementById('checkout-step-1').style.display = 'block';
            document.getElementById('checkout-step-2').style.display = 'none';
        });
    }

    // 18. CATEGORY FILTERING
    const filterLinks = document.querySelectorAll('.mobile-link, .side-bar a');
    filterLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const category = link.innerText.toLowerCase();
            if (category === 'home' || category === 'studio') return;
            
            e.preventDefault();
            const cards = document.querySelectorAll('.rebel-card');
            cards.forEach(card => {
                const name = card.querySelector('h3').innerText.toLowerCase();
                if (name.includes(category.slice(0, -1))) { // Very basic match (e.g. "hoodie" in "Onyx Hoodie")
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
            
            if (mobileMenuOverlay) mobileMenuOverlay.classList.remove('active');
            window.scrollTo({ top: document.querySelector('#tshirts').offsetTop - 100, behavior: 'smooth' });
        });
    });

    updateWishlistUI();
});

// Preloader
window.addEventListener('load', () => {
    const pre = document.getElementById('preloader');
    if (pre) {
        pre.style.opacity = '0';
        setTimeout(() => pre.style.display = 'none', 500);
    }
});
