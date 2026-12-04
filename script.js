// Menandai bahwa JavaScript aktif (dipakai animasi muncul)
document.documentElement.classList.add("js");

// ===== DATA (ubah di sini jika harga atau wilayah berubah) =====

// Nomor WhatsApp owner, format internasional tanpa tanda + (cek ulang ke owner)
const WA_NUMBER = "6285362638372";

// Daftar paket sesuai pricelist 2026
const ICONS = { bersih: "\u{1F9F9}", setrika: "\u{1F455}", halaman: "\u{1F33F}", langganan: "\u{1F4C5}" };

const SERVICES = [
    { nama: "Paket 1", kategori: "bersih", durasi: "2 jam", orang: 2, harga: 180000, info: "Bersih-bersih rumah" },
    { nama: "Paket 2", kategori: "bersih", durasi: "4 jam", orang: 2, harga: 350000, info: "Bersih-bersih rumah, lebih menyeluruh" },
    { nama: "Paket 3", kategori: "setrika", durasi: "2 jam", orang: 2, harga: 180000, info: "Menyetrika baju" },
    { nama: "Paket 5", kategori: "halaman", durasi: "2 jam", orang: 2, harga: 250000, info: "Membersihkan halaman" },
    { nama: "Paket Anak Kos", kategori: "bersih", durasi: "1 jam", orang: 2, harga: 120000, info: "Bersih-bersih untuk kamar atau kos" },
    { nama: "Paket Bulanan", kategori: "langganan", durasi: "4 kali pertemuan", orang: 2, harga: 650000, info: "Berlangganan, jadwal rutin tiap bulan" }
];

// Wilayah layanan: Banda Aceh dan sekitarnya (contoh awal, ketersediaan akhir dikonfirmasi admin)
const AREAS = {
    "Banda Aceh": ["Baiturrahman", "Banda Raya", "Jaya Baru", "Kuta Alam", "Kuta Raja", "Lueng Bata", "Meuraxa", "Syiah Kuala", "Ulee Kareng"],
    "Sekitar Banda Aceh (Aceh Besar)": ["Peukan Bada", "Darussalam", "Baitussalam", "Ingin Jaya", "Krueng Barona Jaya", "Darul Imarah", "Kuta Baro"]
};

// ===== FUNGSI BANTU =====
function waLink(teks) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(teks);
}

function rupiah(angka) {
    return "Rp" + angka.toLocaleString("id-ID");
}

// Semua tautan WhatsApp (class wa-link) diisi otomatis
document.querySelectorAll(".wa-link").forEach(function(el) {
    el.href = waLink(el.dataset.wa);
    el.target = "_blank";
    el.rel = "noopener";
});

// ===== TAMPILKAN KARTU PAKET + ISI PILIHAN FORMULIR =====
const serviceGrid = document.getElementById("serviceGrid");
const paketSelect = document.getElementById("paket");

SERVICES.forEach(function(s) {
    const pesan = "Halo Calling Mama, saya ingin memesan " + s.nama + " (" + s.info + ", " + s.durasi + ").";

    const card = document.createElement("article");
    card.className = "menu-card";
    card.dataset.category = s.kategori;
    card.innerHTML =
        "<div class='icon'>" + ICONS[s.kategori] + "</div>" +
        "<h3>" + s.nama + "</h3>" +
        "<p>" + s.info + "</p>" +
        "<p class='meta'>" + s.durasi + " &bull; " + s.orang + " petugas</p>" +
        "<p class='price'>" + rupiah(s.harga) + "</p>" +
        "<a class='button' target='_blank' rel='noopener' href='" + waLink(pesan) + "'>Pesan paket ini</a>";
    serviceGrid.appendChild(card);

    const opt = document.createElement("option");
    opt.value = s.nama;
    opt.textContent = s.nama + " - " + rupiah(s.harga);
    paketSelect.appendChild(opt);
});

// ===== FILTER KATEGORI (seperti modul) =====
const filterButtons = document.querySelectorAll(".filter-btn");
const menuCards = document.querySelectorAll(".menu-card");

filterButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        const kategori = button.dataset.filter;

        filterButtons.forEach(function(btn) { btn.classList.remove("active"); });
        button.classList.add("active");

        menuCards.forEach(function(card) {
            if (kategori === "semua" || kategori === card.dataset.category) {
                card.style.display = "";
            } else {
                card.style.display = "none";
            }
        });
    });
});

// ===== CEK WILAYAH =====
const areaInput = document.getElementById("areaInput");
const areaResult = document.getElementById("areaResult");
const areaList = document.getElementById("areaList");

Object.keys(AREAS).forEach(function(kota) {
    const judul = document.createElement("span");
    judul.className = "group";
    judul.textContent = kota;
    areaList.appendChild(judul);

    AREAS[kota].forEach(function(kec) {
        const chip = document.createElement("span");
        chip.textContent = kec;
        areaList.appendChild(chip);
    });
});

areaInput.addEventListener("input", function() {
    const cari = areaInput.value.trim().toLowerCase();
    areaResult.className = "";
    areaResult.textContent = "";
    if (cari === "") return;

    const semua = [].concat.apply([], Object.values(AREAS));
    const ketemu = semua.some(function(kec) { return kec.toLowerCase() === cari; });

    if (ketemu) {
        areaResult.textContent = "Wilayahmu masuk area layanan. Admin akan mengonfirmasi jangkauan dan jadwalnya.";
        areaResult.classList.add("ok");
    } else {
        areaResult.textContent = "Belum ada di daftar, tapi tetap bisa ditanyakan. Admin akan mengonfirmasi lewat WhatsApp.";
        areaResult.classList.add("no");
    }
});

// ===== FORMULIR PEMESANAN (validasi lalu kirim ke WhatsApp) =====
const orderForm = document.getElementById("orderForm");
const formMessage = document.getElementById("formMessage");

orderForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const nama = document.getElementById("name").value.trim();
    const paket = document.getElementById("paket").value;
    const kecamatan = document.getElementById("kecamatan").value.trim();
    const catatan = document.getElementById("message").value.trim();

    formMessage.textContent = "";
    formMessage.className = "";

    if (nama === "" || paket === "" || kecamatan === "") {
        formMessage.textContent = "Nama, paket, dan kecamatan wajib diisi!";
        formMessage.classList.add("error");
        return;
    }

    let teks = "Halo Calling Mama, saya " + nama + ". Saya ingin memesan " + paket +
               " di kecamatan " + kecamatan + ".";
    if (catatan !== "") teks += " Catatan: " + catatan;

    window.open(waLink(teks), "_blank");

    formMessage.textContent = "Terima kasih, " + nama + "! WhatsApp akan terbuka dengan pesanmu.";
    formMessage.classList.add("success");
    orderForm.reset();
});

// ===== MENU PONSEL =====
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

menuToggle.addEventListener("click", function() {
    const terbuka = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", terbuka);
});

mainNav.querySelectorAll("a").forEach(function(link) {
    link.addEventListener("click", function() {
        mainNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
    });
});

// ===== BACK TO TOP (seperti modul) =====
const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", function() {
    if (window.scrollY > 300) {
        backToTop.classList.add("show");
    } else {
        backToTop.classList.remove("show");
    }
});

backToTop.addEventListener("click", function() {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// ===== ANIMASI MUNCUL SAAT DI-SCROLL =====
const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("in");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    revealItems.forEach(function(el) { observer.observe(el); });
} else {
    revealItems.forEach(function(el) { el.classList.add("in"); });
}
