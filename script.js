// 1. DOM Elementlerini ve Veri Dizisini Tanımlama
const gorevFormu = document.getElementById('gorevFormu');
const gorevListesi = document.getElementById('gorevListesi');
let gorevler = []; // Tüm görevler bu dizide saklanacak
let calendar; 

// --- VERİ YÖNETİMİ (Local Storage) ---
function localStoreKaydet() {
    localStorage.setItem('ogrenciGorevleri', JSON.stringify(gorevler));
}
function localStoreYukle() {
    const depolananVeri = localStorage.getItem('ogrenciGorevleri');
    if (depolananVeri) {
        gorevler = JSON.parse(depolananVeri);
    }
}
// --- FULLCALENDAR YÖNETİMİ ---
function gorevleriTakvimEventineDonustur(gorevlerDizisi) {
    // Sadece tamamlanmamış görevleri göster
    const aktifGorevler = gorevlerDizisi.filter(g => !g.tamamlandi);

    return aktifGorevler.map(gorev => {
        let renk;
        switch (gorev.tur) {
            case 'Sinav': renk = '#D9534F'; break; // Kırmızı
            case 'Odev': renk = '#5BC0DE'; break;  // Mavi
            default: renk = '#5CB85C'; // Yeşil
        }
        return { 
            id: gorev.id, 
            title: `[${gorev.tur}] ${gorev.ad}`, 
            start: gorev.tarih, 
            allDay: true, 
            color: renk 
        };
    });
}
function takvimiBaslat() {
    localStoreYukle();
    const takvimElementi = document.getElementById('calendar');
    
    // Var olan takvimi sil
    if (calendar) {
        calendar.destroy();
    }
    
    const takvimEventleri = gorevleriTakvimEventineDonustur(gorevler);
    
    // FullCalendar'ı başlat
    calendar = new FullCalendar.Calendar(takvimElementi, {
        initialView: 'dayGridMonth', 
        locale: 'tr', 
        height: 'auto', 
        headerToolbar: {
            left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek'
        }, 
        events: takvimEventleri 
    });
    calendar.render();
    
    // Liste görünümünü de güncelle
    gorevleriEkranaYansit(); 
}

// --- GÖREV EKLEME ve LİSTE YÖNETİMİ ---
function gorevOlustur() {
    const ad = document.getElementById('gorevAdi').value.trim();
    const tarih = document.getElementById('gorevTarihi').value;
    const tur = document.getElementById('gorevTuru').value;
    const aciklama = document.getElementById('gorevAciklama').value.trim();
    if (ad === "" || tarih === "") return null;
    return {
        id: Date.now(), ad: ad, tarih: tarih, tur: tur, aciklama: aciklama, tamamlandi: false
    };
}
function gorevleriEkranaYansit() {
    gorevListesi.innerHTML = ''; 
    const siraliGorevler = gorevler
        .filter(g => !g.tamamlandi)
        .sort((a, b) => new Date(a.tarih) - new Date(b.tarih));
    
    siraliGorevler.forEach(gorev => {
        const listItem = document.createElement('li');
        listItem.innerHTML = `
            <strong>[${gorev.tur}] ${gorev.ad}</strong> (${gorev.tarih})
            <p>${gorev.aciklama}</p>
            <button onclick="goreviTamamla(${gorev.id})" style="float:right; background: #f0ad4e; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer;">
                Tamamla
            </button>`;
        gorevListesi.appendChild(listItem);
    });
}
function goreviTamamla(id) {
    const gorevIndex = gorevler.findIndex(g => g.id === id);
    if (gorevIndex !== -1) {
        gorevler[gorevIndex].tamamlandi = true;
        localStoreKaydet(); 
        takvimiBaslat(); 
    }
}
// --- OLAY DİNLEYİCİLERİ ---
gorevFormu.addEventListener('submit', function(event) {
    event.preventDefault(); 
    const yeniGorev = gorevOlustur(); 
    if (yeniGorev) {
        gorevler.push(yeniGorev);
        localStoreKaydet(); 
        takvimiBaslat(); 
        gorevFormu.reset(); 
    }
});

// --- UYGULAMA BAŞLANGICI ---
// Sayfa yüklendiğinde, takvimi ve listeyi başlat
document.addEventListener('DOMContentLoaded', takvimiBaslat);