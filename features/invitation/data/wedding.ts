import { toCalendarTimestamp } from '../lib/event-time';

export const invitation = {
  date: '26/12',
  dateISO: '2026-12-26',
  startsAt: '2026-12-26T07:00:00+07:00',
  calendarEndsAt: '2026-12-26T13:00:00+07:00',
  timeZone: 'Asia/Jakarta',
  time: '07.00 WIB',
  dateLong: 'Sabtu, 26 Desember 2026',
  dateEnglish: '26 December 2026',
  year: '2026',
  bride: 'Intan',
  groom: 'Verdo',
  venue: 'Hotel Dana Solo',
  address:
    'Jl. Slamet Riyadi St No.286, Sriwedari, Laweyan, Kota Surakarta, Jawa Tengah 57141',
};

export const coupleDisplayName = `${invitation.bride} & ${invitation.groom}`;

export const googleCalendarUrl = `https://calendar.google.com/calendar/render?${new URLSearchParams(
  {
    action: 'TEMPLATE',
    text: `The Wedding of ${coupleDisplayName}`,
    dates: `${toCalendarTimestamp(invitation.startsAt)}/${toCalendarTimestamp(invitation.calendarEndsAt)}`,
    details: `Pernikahan ${invitation.bride} dan ${invitation.groom}`,
    location: `${invitation.venue}, Indonesia`,
    ctz: invitation.timeZone,
  },
).toString()}`;

export const couple = [
  {
    title: 'The Bride',
    name: invitation.bride,
    fullName: 'Carolina Haslita Intan Cahyaningrum, S.M',
    photo: {
      src: '/images/profiles/bride-2.webp',
      width: 1446,
      height: 1087,
      position: '85% 100%',
      zoom: 1.52,
    },
    family:
      'Putri pertama dari\nBpk. Mayjen TNI (purn) Hendrikus Joko R.\n&\nIbu Joelia Eri S. S.E',
    socialHandle: 'intan1210',
  },
  {
    title: 'The Groom',
    name: invitation.groom,
    fullName: 'Benidiktus Verdo Daviarta, S.E, M.M.S.I',
    photo: {
      src: '/images/profiles/groom-2.webp',
      width: 1445,
      height: 1088,
      position: '0% 35%',
      zoom: 1.25,
    },
    family:
      'Putra kedua dari\nBpk. Kolonel (purn) Drs. Eduardus C. Lustyo Widanarto.\n&\nIbu Dra. Anna Maria Elvirayati.',
    socialHandle: 'verdo_aseli',
  },
] as const;

export const bankAccounts = [
  {
    bank: 'Mandiri',
    logo: '/images/mandiri.svg',
    holder: 'Benidiktus Verdo Dav',
    displayNumber: '1570 0102 6013 2',
    number: '1570010260132',
    owner: invitation.groom,
  },
  {
    bank: 'BCA',
    logo: '/images/bca.svg',
    holder: 'Carolina Haslita Intan C.',
    displayNumber: '1662 4558 94',
    number: '1662455894',
    owner: invitation.bride,
  },
] as const;

export const events = [
  {
    title: 'Sakramen Perkawinan',
    time: '07.00 - 09.00 WIB',
    venue: 'Gereja Katolik St. Maria Diangkat Ke Surga - Paroki Palur',
    addressLine1: 'Jl. Cempaka No.1, Randurejo, Ngringo,',
    addressLine2: 'Kabupaten Karanganyar, Jawa Tengah 57772',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Paroki%20St.%20Maria%20Diangkat%20Ke%20Surga%20-%20Palur%2C%20Jl.%20Cemp.%20No.1%2C%20Randurejo%2C%20Ngringo%2C%20Karanganyar%2C%20Kabupaten%20Karanganyar%2C%20Jawa%20Tengah%2057772',
  },
  {
    title: 'Resepsi',
    time: '11.00 - 13.00 WIB',
    venue: invitation.venue,
    addressLine1: 'Jl. Slamet Riyadi No.286, Sriwedari, Laweyan',
    addressLine2: 'Kota Surakarta, Jawa Tengah 57141',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Hotel%20Dana%20Solo%2C%20Jl.%20Slamet%20Riyadi%20St%20No.286%2C%20Sriwedari%2C%20Laweyan%2C%20Surakarta%20City%2C%20Central%20Java%2057141',
  },
];

export const story = [
  {
    title: 'Awal Bertemu',
    text: 'Tahun 2021 menjadi awal perkenalan kita. Dari percakapan singkat yang sederhana, sampai berbagi cerita lucu dan aneh, membuat kita semakin dekat dan mengenal satu sama lain. Proses perkenalan ini bisa dibilang cukup lama, hampir satu setengah tahun, sampai akhirnya kita berdua bisa sama sama yakin untuk memulai hubungan yang serius.',
  },
  {
    title: 'Menjalin Hubungan',
    text: 'Hubungan kita dipenuhi banyak cerita, banyak pertengkaran dan banyak keseruan juga. Nggak terasa semuanya udah berjalan begitu aja, hampir tiga setengah tahun. Dan setelah ini kita masih punya banyak mimpi yang mau diwujudkan bersama, salah satunya mengucap janji perkawinan di depan altar gereja.',
  },
  {
    title: 'Hari Pernikahan',
    text: 'Hari pernikahan ini menjadi salah satu momen yang telah lama kami impikan bersama. Rasanya akan semakin bermakna jika orang-orang terkasih turut hadir untuk berbagi kebahagiaan dan mengiringi langkah awal kami dalam menempuh perjalanan kehidupan sebagai suami dan istri.',
  },
];
