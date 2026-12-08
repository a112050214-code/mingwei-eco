頂部頁首語意容器 [header.site-header]
└── 版心對齊容器 [.container.site-header__inner]
    ├── 品牌識別連結 [a.brand-logo -> href="index.html"]
    │   ├── 原生內嵌向量圖示 [svg.brand-logo__icon]（環保葉片與盾牌意象，無外部套件）
    │   └── 品牌主標文字 [span.brand-logo__text]：「洺葳環保有限公司」
    ├── 手機版漢堡按鈕 [button.nav-toggle]（含 aria-expanded="false"、aria-controls="primaryNav"）
    │   ├── 漢堡線條一 [span.nav-toggle__bar]
    │   ├── 漢堡線條二 [span.nav-toggle__bar]
    │   └── 漢堡線條三 [span.nav-toggle__bar]
    └── 全站主導覽區 [nav#primaryNav.site-nav]（含 aria-label="全站主導覽"）
        ├── 導覽清單 [ul.site-nav__list]
        │   ├── 清單項 1 [li.site-nav__item] -> 連結 [a.site-nav__link -> href="index.html"]：「首頁」
        │   ├── 清單項 2 [li.site-nav__item] -> 連結 [a.site-nav__link -> href="team.html"]：「專業團隊」
        │   ├── 清單項 3 [li.site-nav__item] -> 連結 [a.site-nav__link -> href="services.html"]：「服務項目」
        │   └── 清單項 4 [li.site-nav__item] -> 連結 [a.site-nav__link -> href="contact.html"]：「聯絡方式」
        └── 導覽列轉換鈕 [a.btn.btn--accent.site-nav__cta]：「LINE 拍照估價」