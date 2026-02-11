// ========================================
// index.html 用 JavaScript
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    initScrollAnimations();
    initHeroScroll();
});

/**
 * スクロールアニメーションの初期化
 */
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // スクロールで表示する要素を監視
    document.querySelectorAll('.scroll-reveal').forEach(el => {
        observer.observe(el);
    });

    // 機能セクション全体の監視
    const featuresSection = document.querySelector('.features-section');
    if (featuresSection) {
        observer.observe(featuresSection);
    }
}

/**
 * ヒーローセクションのスクロール効果
 */
function initHeroScroll() {
    // ヒーローセクションのフェード効果はユーザーの要望により停止
}

/**
 * スムーズスクロール
 */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});
