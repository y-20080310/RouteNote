// ========================================
// 共通ナビゲーション機能
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
});

/**
 * ナビゲーションバーの初期化
 */
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    const navbarToggle = document.querySelector('.navbar-toggle');
    const navbarNav = document.querySelector('.navbar-nav');

    // スクロール時のナビゲーションバー背景
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // ハンバーガーメニューのトグル
    if (navbarToggle) {
        navbarToggle.addEventListener('click', () => {
            navbarToggle.classList.toggle('active');
            navbarNav.classList.toggle('active');
        });

        // メニューリンクをクリックしたらメニューを閉じる
        const navLinks = navbarNav.querySelectorAll('.navbar-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navbarToggle.classList.remove('active');
                navbarNav.classList.remove('active');
            });
        });

        // メニュー外をクリックしたら閉じる
        document.addEventListener('click', (e) => {
            if (!navbar.contains(e.target)) {
                navbarToggle.classList.remove('active');
                navbarNav.classList.remove('active');
            }
        });
    }
}
