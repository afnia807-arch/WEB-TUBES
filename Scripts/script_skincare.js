// 0. FIREBASE SETUP & CONFIGURATION (Diambil dari auth js)

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {
    getAuth,
    signInWithPopup,
    GoogleAuthProvider,
    signOut,
    onAuthStateChanged
}from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

// KONFIGURASI FIREBASE 
const firebaseConfig = {
    apiKey: "AIzaSyAKLbUdsvKPh4b_9B3IWIw24YyiMH1TSug",
    authDomain: "web-tubes-apniw.firebaseapp.com",
    projectId: "web-tubes-apniw",
    storageBucket: "web-tubes-apniw.firebasestorage.app",
    messagingSenderId: "952671413872",
    appId: "1:952671413872:web:6842a2b8c1083f9ec676b5",
    measurementId: "G-ZSBHYNGWBN"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// 1. Deklarasi Fungsi Utama dan Variabel Global

let PRODUCTS_DATA = null;
let currentUser = null; //

const CATEGORY_MAP = {
    'cleansing': 'cleanser',
    'facial-wash': 'facewash',
    'moisturizer': 'moisturizer',
    'sunscreen': 'sunscreen'
};

const CATEGORY_TITLES = {
    'cleanser': 'Cleanser Products',
    'facewash': 'Facial Wash Products',
    'moisturizer': 'Moisturizer Products',
    'sunscreen': 'Sunscreen Products'
};

// Elemen DOM untuk UI Autentikasi (ID ini ada di index.html)
const btnLogin = document.getElementById('btn-login');
const btnLogout = document.getElementById('btn-logout');
const profileDropdownToggle = document.getElementById('profile-dropdown-toggle');
const userNameDisplay = document.getElementById('user-name');
const userEmailDisplay = document.getElementById('user-email-display');
const userPhoto = document.getElementById('user-photo');

// FUNGSI BARU: MENAMPILKAN DETAIL PRODUK VIA MODAL

function showProductDescription(productId, categoryKey) {
    if (!PRODUCTS_DATA || !PRODUCTS_DATA.categories[categoryKey]) return;

    // produk berdasarkan ID di kategori yang benar
    const product = PRODUCTS_DATA.categories[categoryKey].find(p => p.id === productId);

    if (product) {
        // konten modal dengan data dari JSON
        document.getElementById('modalProductName').innerText = product.name;
        document.getElementById('modalProductBrand').innerText = product.brand;
        document.getElementById('modalProductSkinType').innerText = product.skin_type;
        document.getElementById('modalProductDescription').innerText = product.description;
        document.getElementById('modalProductImage').src = product.image;
        document.getElementById('modalProductImage').alt = product.name;
        
        const productModal = new bootstrap.Modal(document.getElementById('productDescModal'));
        productModal.show();
    } else {
        console.error("Produk tidak ditemukan:", productId);
    }
}

//fungsi ini ke global scope agar bisa diakses dari onclick di HTML
window.showProductDescription = showProductDescription;

// 2. FUNGSI FIREBASE (onAuthStateChanged)

function handleAuthUI(user) {
    if (user) {
        // KONDISI SUDAH LOGIN 
        currentUser = user;
        if (userNameDisplay) userNameDisplay.innerText = user.displayName;
        if (userEmailDisplay) userEmailDisplay.innerText = user.email;

        // LOGIKA UNTUK FOTO
        if (userPhoto && user.photoURL) {
            userPhoto.src = user.photoURL;
            userPhoto.alt = user.displayName; 
        } else if (userPhoto) {
            userPhoto.src = 'Assets/default_avatar.png'; 
            userPhoto.alt = user.displayName;
        }

        if (btnLogin) btnLogin.style.display = 'none';
        if (profileDropdownToggle) profileDropdownToggle.style.display = 'flex'; 
        
    } else {
        if (userPhoto) userPhoto.src = ''; 
        if (btnLogin) btnLogin.style.display = 'block';
        if (profileDropdownToggle) profileDropdownToggle.style.display = 'none';
    }
}

onAuthStateChanged(auth, handleAuthUI);

// 3. Fungsi Asynchronous: Memuat Data Produk dari products.json

async function loadProductsData() {
    try {
        const response = await fetch('products.json'); 

        if (!response.ok) {
            throw new Error(`Gagal memuat data: ${response.statusText} (${response.status})`);
        }
        
        PRODUCTS_DATA = await response.json();
        
        initializeEventListeners();

        // deep linking
        const initialCategory = window.location.hash.substring(1);
        const mappedCategory = CATEGORY_MAP[initialCategory];
        // Hanya tampil kategori jika user sudah login
        if (mappedCategory && currentUser) { 
            showCategory(mappedCategory);
        } else if (mappedCategory) {
            backToHome(); 
        }

    } catch (error) {
        console.error("Terjadi error saat memuat data produk:", error);
        document.body.innerHTML = '<div class="container text-center py-5"><h2>Gagal Memuat Aplikasi</h2><p class="text-danger">Tidak dapat memuat data produk. Pastikan file "products.json" ada dan formatnya benar.</p></div>';
    }
}

// 4. Fungsi Logika Utama: Menampilkan Halaman Kategori

function showCategory(categoryKey) {
    if (!PRODUCTS_DATA || !PRODUCTS_DATA.categories || !PRODUCTS_DATA.categories[categoryKey]) {
        console.error(`Kategori ${categoryKey} tidak ditemukan di data.`);
        return;
    }

    const products = PRODUCTS_DATA.categories[categoryKey];
    
    const heroSection = document.querySelector('.hero-section');
    if (heroSection) heroSection.style.display = 'none';
    
    const purposeSection = document.querySelector('.purpose-section');
    if (purposeSection) purposeSection.style.display = 'none';
    
    const showcaseSection = document.querySelector('.showcase-section');
    if (showcaseSection) showcaseSection.style.display = 'none';
    
    let categorySection = document.getElementById('category-section');
    if (!categorySection) {
        categorySection = document.createElement('section');
        categorySection.id = 'category-section';
        categorySection.className = 'category-section';
        document.body.appendChild(categorySection);
    }
    
    let productsHTML = `
        <div class="container py-5">
            <div class="text-center mb-5">
                <h2 class="category-page-title">${CATEGORY_TITLES[categoryKey]}</h2>
                <p class="category-subtitle">Temukan produk ${CATEGORY_TITLES[categoryKey].toLowerCase()} yang sesuai dengan kebutuhan kulitmu</p>
            </div>
            <div class="row">
    `;
    
products.forEach(product => {
    productsHTML += `
        <div class="col-lg-3 col-md-4 col-sm-6 mb-4">
            <div class="product-detail-card">
                <div class="product-image-wrapper">
                    <img src="${product.image}" alt="${product.brand} ${product.name}" class="product-detail-img">
                </div>
                <div class="product-detail-content">
                    <div class="product-brand">${product.brand}</div>
                    <h5 class="product-name">${product.name}</h5>
                    <div class="skin-type-badge">${product.skin_type}</div>
                    
                    <button class="btn btn-sm btn-login mt-auto" 
                            onclick="window.showProductDescription(${product.id}, '${categoryKey}')"
                            style="padding: 0.5rem 1rem; font-size: 0.9rem;">
                        Lihat Deskripsi
                    </button>
                </div>
            </div>
        </div>
    `;
});
    
    productsHTML += `
            </div>
            <div class="text-center mt-4">
                <button class="btn btn-back-home" onclick="window.backToHome()">
                    ← Kembali ke Home
                </button>
            </div>
        </div>
    `;
    
    categorySection.innerHTML = productsHTML;
    categorySection.style.display = 'block';
    
    window.history.pushState(null, null, `#${Object.keys(CATEGORY_MAP).find(key => CATEGORY_MAP[key] === categoryKey)}`);

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 5. Fungsi Navigasi: Kembali ke Halaman Utama

function backToHome() {
    const heroSection = document.querySelector('.hero-section');
    if (heroSection) heroSection.style.display = 'block';

    const purposeSection = document.querySelector('.purpose-section');
    if (purposeSection) purposeSection.style.display = 'block';

    const showcaseSection = document.querySelector('.showcase-section');
    if (showcaseSection) showcaseSection.style.display = 'block';
 
    const categorySection = document.getElementById('category-section');
    if (categorySection) {
        categorySection.style.display = 'none';
    }

    window.history.pushState(null, null, window.location.pathname + window.location.search);
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 6. Inisialisasi Event Listeners & Logika Otomatis

function initializeEventListeners() {
    // 6A. LOGIKA AKSES DROPDOWN REKOMENDASI 
    document.querySelectorAll('.dropdown-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
    if (!currentUser) {

    const loginModal = new bootstrap.Modal(document.getElementById('loginRequiredModal'));
    
    loginModal.show();
    return; 
}

            // Jika sudah login: tampilkan kategori
            const categoryHash = this.getAttribute('href').replace('#', '');
            const categoryKey = CATEGORY_MAP[categoryHash];
            
            if (categoryKey) {
                showCategory(categoryKey);
            }
        });
    });
    
    // 6B. FUNGSI TOMBOL HOME di Navbar
    const navHomeLink = document.getElementById('navHomeLink');
    if (navHomeLink) {
        navHomeLink.addEventListener('click', function(e) {
            e.preventDefault(); 
            window.backToHome(); 
        });
    }

    // 6C. FUNGSI LOGIN 
    if (btnLogin) {
        btnLogin.addEventListener('click', () => {
            // Memicu Pop-up Login Google
            signInWithPopup(auth, provider)
                .then((result) => {
                    // Berhasil login, UI dihandle oleh onAuthStateChanged
                    console.log("Login Berhasil:", result.user.displayName);
                })
                .catch((error) => {
                    console.error("Error Login:", error.message);
                    alert("Gagal login: " + error.message);
                });
        });
    }

    // 6D. FUNGSI LOGOUT 
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            signOut(auth)
                .then(() => {
                    console.log("Berhasil Logout");
                    window.backToHome(); // Kembali ke home setelah logout
                })
                .catch((error) => {
                    console.error("Error Logout:", error);
                    alert("Gagal logout: " + error.message);
                });
        });
    }

    // 6E. LOGIKA AUTO LOGOUT PADA TOMBOL PORTFOLIO 
    const portfolioLink = document.querySelector('.navbar-brand');
    const urlDummy = portfolioLink ? portfolioLink.getAttribute('href') : '../test.html'; 

    if (portfolioLink) {
        portfolioLink.addEventListener('click', function(e) {
            if (currentUser) {
                e.preventDefault();
                signOut(auth)
                    .then(() => {
                        window.location.href = urlDummy;
                    })
                    .catch((error) => {
                        console.error("Gagal Auto-Logout:", error);
                        window.location.href = urlDummy;
                    });
            }
        });
    }
}

// 7. PENGATURAN GLOBAL & INIASIALISASI

window.backToHome = backToHome; 

document.addEventListener('DOMContentLoaded', loadProductsData);