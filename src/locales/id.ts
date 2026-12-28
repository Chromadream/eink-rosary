import type { LocalePack } from './types';

// Prayers, mystery titles and order: https://ekatolik.com/doa-rosario
// Spelling is kept as published there, including both "Putera" and "Putra".
// Terpujilah and the opening greetings are not part of that page; their source is
// noted below.
const pack: LocalePack = {
  form: {
    opening: [
      'signOfCross',
      'creed',
      'ourFather',
      'hailMary',
      'hailMary',
      'hailMary',
      'gloryBe',
      'blessedBe',
    ],
    decade: [
      'mystery',
      'ourFather',
      'hailMary',
      'hailMary',
      'hailMary',
      'hailMary',
      'hailMary',
      'hailMary',
      'hailMary',
      'hailMary',
      'hailMary',
      'hailMary',
      'gloryBe',
      'blessedBe',
      'fatima',
    ],
    closing: ['hailHolyQueen', 'closing', 'signOfCross'],
  },
  prayers: {
    signOfCross: {
      name: 'Tanda Salib',
      text: 'Dalam nama Bapa, dan Putera, dan Roh Kudus. Amin.',
    },
    creed: {
      name: 'Aku Percaya',
      text: `Aku percaya akan Allah, Bapa yang mahakuasa, pencipta langit dan bumi.
Dan akan Yesus Kristus, Putra-Nya yang tunggal, Tuhan kita,
yang dikandung dari Roh Kudus, dilahirkan oleh Perawan Maria;
yang menderita sengsara dalam pemerintahan Pontius Pilatus,
disalibkan, wafat dan dimakamkan;
yang turun ke tempat penantian,
pada hari ketiga bangkit dari antara orang mati;
yang naik ke surga,
duduk di sebelah kanan Allah Bapa yang mahakuasa;
dari situ Ia akan datang mengadili orang hidup dan mati.
Aku percaya akan Roh Kudus,
Gereja Katolik yang kudus, persekutuan para kudus,
pengampunan dosa, kebangkitan badan, kehidupan kekal. Amin.`,
    },
    ourFather: {
      name: 'Bapa Kami',
      text: `Bapa kami yang ada di surga,
dimuliakanlah nama-Mu,
datanglah kerajaan-Mu,
jadilah kehendak-Mu
di atas bumi seperti di dalam surga.
Berilah kami rezeki pada hari ini,
dan ampunilah kesalahan kami,
seperti kami pun mengampuni yang bersalah kepada kami;
dan janganlah masukkan kami ke dalam pencobaan,
tetapi bebaskanlah kami dari yang jahat. Amin.`,
    },
    hailMary: {
      name: 'Salam Maria',
      text: `Salam Maria, penuh rahmat, Tuhan sertamu.
Terpujilah engkau di antara wanita,
dan terpujilah buah tubuhmu, Yesus.
Santa Maria, Bunda Allah,
doakanlah kami yang berdosa ini
sekarang dan waktu kami mati. Amin.`,
    },
    gloryBe: {
      name: 'Kemuliaan',
      text: `Kemuliaan kepada Bapa, dan Putera, dan Roh Kudus,
seperti pada permulaan, sekarang, selalu, dan sepanjang segala abad. Amin.`,
    },
    // https://www.liputan6.com/hot/read/5337589/panduan-doa-rosario-lengkap-dengan-doa-permohonan-simak-juga-peristiwa-pentingnya
    blessedBe: {
      name: 'Terpujilah',
      text: `Terpujilah nama Yesus, Maria, dan Yosef,
sekarang dan selama-lamanya. Amin.`,
    },
    fatima: {
      name: 'Doa Fatima',
      text: `Ya Yesus, ampunilah dosa-dosa kami, selamatkanlah kami dari api neraka, dan hantarlah jiwa-jiwa ke surga, terutama mereka yang sangat membutuhkan kerahiman-Mu.`,
    },
    hailHolyQueen: {
      name: 'Salam, Ya Ratu',
      text: `Salam, ya Ratu, Bunda belaskasih, hidup, hiburan dan harapan kami, salam.
Kepada dikau kami, putra-putra Hawa yang terbuang, berseru dalam keluh kesah.
Kepada dikau kami mengeluh, sambil meratap di lembah duka ini.
Sudilah, ya pengantara kami yang berbelas kasih,
mengarahkan pandanganmu yang penuh belaskasih kepada kami.
Dan sesudah pengasingan ini, tunjukkanlah kepada kami Yesus, buah tubuhmu yang terpujilah.
O Bunda yang pemurah, o Bunda yang baik hati, o Maria Perawan yang manis.`,
    },
    closing: {
      name: 'Doa Penutup',
      text: `Doakanlah kami, ya Santa Bunda Allah.
Supaya kami layak menerima janji Kristus.

Marilah kita berdoa:
Ya Allah, Putra-Mu yang tunggal telah memperoleh pahala penebusan bagi kami dengan hidup, wafat dan kebangkitan-Nya. Semoga dengan merenungkan peristiwa-peristiwa Rosario Suci Perawan Maria ini, kami dapat menghayati isinya dan memperoleh apa yang dijanjikan di dalamnya. Demi Kristus, Tuhan kami. Amin.`,
    },
  },
  mysteries: {
    joyful: {
      name: 'Peristiwa Gembira',
      titles: [
        'Malaikat Gabriel membawa kabar kepada Maria',
        'Maria mengunjungi Elisabeth',
        'Yesus dilahirkan di Betlehem',
        'Yesus dipersembahkan dalam Bait Allah',
        'Yesus ditemukan dalam Bait Allah',
      ],
    },
    luminous: {
      name: 'Peristiwa Terang',
      titles: [
        'Yesus dibaptis di Sungai Yordan',
        'Yesus menyatakan diri-Nya pada pesta perkawinan di Kana',
        'Yesus mewartakan Kerajaan Allah dan mengajak bertobat',
        'Yesus menampakkan kemuliaan-Nya',
        'Yesus menetapkan Ekaristi',
      ],
    },
    sorrowful: {
      name: 'Peristiwa Sedih',
      titles: [
        'Yesus berdoa dalam sakrat maut di Taman Zaitun',
        'Yesus didera',
        'Yesus dimahkotai duri',
        'Yesus memanggul salib ke Gunung Kalvari',
        'Yesus wafat di kayu salib',
      ],
    },
    glorious: {
      name: 'Peristiwa Mulia',
      titles: [
        'Yesus bangkit dari mati',
        'Yesus naik ke surga',
        'Roh Kudus turun atas para rasul',
        'Maria diangkat ke surga',
        'Maria dimahkotai di surga',
      ],
    },
  },
  // https://www.liputan6.com/hot/read/5337589/panduan-doa-rosario-lengkap-dengan-doa-permohonan-simak-juga-peristiwa-pentingnya
  greetings: [
    'Salam, Putri Allah Bapa,',
    'Salam, Bunda Allah Putra,',
    'Salam, Mempelai Allah Roh Kudus,',
  ],
  ui: {
    appName: 'Rosario',
    opening: 'Pembukaan',
    closing: 'Penutup',
    mystery: 'Peristiwa',
    start: 'Mulai',
    back: 'Kembali',
    next: 'Lanjut',
    finish: 'Selesai',
    settings: 'Pengaturan',
    close: 'Tutup',
    language: 'Bahasa',
    theme: 'Tema',
    themes: { auto: 'Ikuti perangkat', light: 'Terang', dark: 'Gelap', eink: 'E-ink' },
    text: 'Teks',
    prayerText: 'Tampilkan teks doa',
    hailMaryText: 'Tampilkan teks Salam Maria',
    mysteries: 'Peristiwa',
    restart: 'Mulai dari awal',
  },
};

export default pack;
