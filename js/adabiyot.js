// ===== MAKTAB DASTURI VIKTORINALARI =====
// Viktorina sahifasida: asarlar va mavzular bo'yicha savollar (4 ta variant, 20 soniya).
// Savollar to'plami: ADABIYOT_MAVZULARI. Har savol: [savol, to'g'ri javob, 3 ta noto'g'ri variant].
// Ball — oddiy viktorina bilan bir xil (kuniga birinchi natija darajaga qo'shiladi).

const ADABIYOT_MAVZULARI = {
  otkan: {
    nom: "«O'tkan kunlar»", belgi: "📕", izoh: "Abdulla Qodiriy romani",
    savollar: [
      ["«O'tkan kunlar» romanining muallifi kim?", "Abdulla Qodiriy", "Cho'lpon", "Oybek", "Abdulla Qahhor"],
      ["Romanning bosh qahramoni kim?", "Otabek", "Anvar", "Akbarali", "Hoshimjon"],
      ["Otabekning otasi kim?", "Yusufbek hoji", "Mirzakarim qutidor", "Razzoq so'fi", "Solih maxdum"],
      ["Otabekning onasi kim?", "O'zbek oyim", "Oftob oyim", "Zaynab", "Xushro'y"],
      ["Kumushning otasi kim?", "Mirzakarim qutidor", "Yusufbek hoji", "Homid", "Hasanali"],
      ["Kumush qaysi shaharda yashaydi?", "Marg'ilon", "Buxoro", "Samarqand", "Xiva"],
      ["Otabek qaysi shahardan?", "Toshkent", "Marg'ilon", "Qo'qon", "Andijon"],
      ["Otabekning ikkinchi xotini kim?", "Zaynab", "Ra'no", "Zebi", "Barchin"],
      ["Otabekning sodiq xizmatkori kim?", "Hasanali", "Homid", "Miryoqub", "Qorajon"],
      ["Otabek bilan Kumush orasiga nifoq solgan salbiy qahramon kim?", "Homid", "Hasanali", "Yusufbek hoji", "Akbarali mingboshi"],
      ["«O'tkan kunlar» o'zbek adabiyotida qanday asar sifatida mashhur?", "Birinchi o'zbek romani", "Birinchi o'zbek dramasi", "Birinchi xalq dostoni", "Birinchi she'riy to'plam"],
      ["Abdulla Qodiriy qaysi taxallus bilan ham yozgan?", "Julqunboy", "Foniy", "Cho'lpon", "Hamza"],
    ],
  },
  kecha: {
    nom: "«Kecha va kunduz»", belgi: "🌗", izoh: "Cho'lpon romani",
    savollar: [
      ["«Kecha va kunduz» romanining muallifi kim?", "Cho'lpon", "Abdulla Qodiriy", "Fitrat", "Hamza Hakimzoda Niyoziy"],
      ["Romanning bosh qahramoni bo'lgan qiz kim?", "Zebi", "Kumush", "Ra'no", "Barchin"],
      ["Zebining otasi kim?", "Razzoq so'fi", "Yusufbek hoji", "Solih maxdum", "Mirzakarim qutidor"],
      ["Zebi kimga xotin qilib beriladi?", "Akbarali mingboshiga", "Otabekka", "Miryoqubga", "Anvarga"],
      ["Akbarali mingboshining ayyor yordamchisi kim?", "Miryoqub", "Hasanali", "Homid", "Ultontoz"],
      ["Cho'lponning asl ismi nima?", "Abdulhamid", "Abdurauf", "Abdulla", "Mahmudxo'ja"],
      ["«Cho'lpon» taxallusi nimani anglatadi?", "Tong yulduzi", "Qora tun", "Bahor shamoli", "Oy nuri"],
      ["Qaysi asar Cho'lponga tegishli?", "«Yorqinoy»", "«Padarkush»", "«Abulfayzxon»", "«Sarob»"],
    ],
  },
  alpomish: {
    nom: "«Alpomish»", belgi: "🐎", izoh: "O'zbek xalq dostoni",
    savollar: [
      ["«Alpomish» qanday asar?", "Xalq dostoni", "Roman", "Drama", "Hikoya"],
      ["Alpomishning suyuklisi kim?", "Barchin", "Kumush", "Zebi", "Layli"],
      ["Alpomishning otining nomi nima?", "Boychibor", "G'irot", "Duldul", "Rahsh"],
      ["Alpomish qaysi elning botiri?", "Qo'ng'irot", "Qalmoq", "Mang'it", "Qipchoq"],
      ["Alpomishning otasi kim?", "Boybo'ri", "Boysari", "Ultontoz", "Toychixon"],
      ["Barchinning otasi kim?", "Boysari", "Boybo'ri", "Qorajon", "Ultontoz"],
      ["Alpomish bilan do'stlashgan qalmoq botiri kim?", "Qorajon", "Ultontoz", "Toychixon", "Ko'kaldosh"],
      ["Alpomish yo'qligida yurtini egallab olgan zolim kim?", "Ultontoz", "Qorajon", "Boysari", "Toychixon"],
      ["Alpomish qalmoq yurtida necha yil zindonda yotadi?", "7 yil", "3 yil", "12 yil", "40 yil"],
    ],
  },
  navoiy: {
    nom: "Alisher Navoiy", belgi: "🕌", izoh: "Hayoti va asarlari",
    savollar: [
      ["Alisher Navoiy qaysi shaharda tug'ilgan?", "Hirot", "Samarqand", "Buxoro", "Andijon"],
      ["Alisher Navoiy qaysi yili tug'ilgan?", "1441-yil", "1370-yil", "1483-yil", "1501-yil"],
      ["«Xamsa» nechta dostondan iborat?", "5 ta", "3 ta", "7 ta", "4 ta"],
      ["Qaysi doston «Xamsa»ga kirmaydi?", "«Lison ut-tayr»", "«Farhod va Shirin»", "«Layli va Majnun»", "«Saddi Iskandariy»"],
      ["«Xamsa»ning birinchi dostoni qaysi?", "«Hayrat ul-abror»", "«Sab'ai sayyor»", "«Farhod va Shirin»", "«Saddi Iskandariy»"],
      ["Turkiy tilning boyligini isbotlagan Navoiy asari qaysi?", "«Muhokamat ul-lug'atayn»", "«Boburnoma»", "«Qutadg'u bilig»", "«Devonu lug'otit turk»"],
      ["Navoiyning yaqin do'sti bo'lgan Hirot hukmdori kim?", "Husayn Boyqaro", "Amir Temur", "Mirzo Ulug'bek", "Zahiriddin Bobur"],
      ["Navoiy fors tilidagi she'rlarida qaysi taxallusni qo'llagan?", "Foniy", "Navoiy", "Julqunboy", "Cho'lpon"],
    ],
  },
  jadidlar: {
    nom: "Jadidlar", belgi: "🖋", izoh: "Ma'rifatparvarlar va ularning asarlari",
    savollar: [
      ["«Jadid» so'zi nimani anglatadi?", "Yangi", "Eski", "Ilm", "Maktab"],
      ["«Padarkush» dramasining muallifi kim?", "Mahmudxo'ja Behbudiy", "Abdurauf Fitrat", "Hamza Hakimzoda Niyoziy", "Abdulla Avloniy"],
      ["«Turkiy guliston yoxud axloq» asarining muallifi kim?", "Abdulla Avloniy", "Mahmudxo'ja Behbudiy", "Cho'lpon", "Munavvar qori"],
      ["«Tarbiya biz uchun yo hayot — yo mamot, yo najot — yo halokat...» degan so'zlar kimniki?", "Abdulla Avloniy", "Alisher Navoiy", "Abdulla Qodiriy", "Abdurauf Fitrat"],
      ["«Abulfayzxon» fojiasining muallifi kim?", "Abdurauf Fitrat", "Cho'lpon", "Mahmudxo'ja Behbudiy", "Abdulla Qodiriy"],
      ["«Tarjumon» gazetasini chiqargan ma'rifatparvar kim?", "Ismoil Gaspirali", "Mahmudxo'ja Behbudiy", "Is'hoqxon Ibrat", "Sadriddin Ayniy"],
      ["Jadidlar ochgan yangi usuldagi maktablar qanday atalgan?", "Usuli jadid maktablari", "Madrasa", "Qorixona", "Litsey"],
      ["Qaysi adib ham jadidlar safida bo'lgan?", "Abdulla Qodiriy", "Alisher Navoiy", "Zahiriddin Bobur", "Mirzo Ulug'bek"],
    ],
  },
  mehrob: {
    nom: "«Mehrobdan chayon»", belgi: "🦂", izoh: "Abdulla Qodiriy romani",
    savollar: [
      ["«Mehrobdan chayon» romanining muallifi kim?", "Abdulla Qodiriy", "Oybek", "Cho'lpon", "Abdulla Qahhor"],
      ["Romandagi asosiy oshiq-ma'shuqlar kimlar?", "Anvar va Ra'no", "Otabek va Kumush", "Yo'lchi va Gulnor", "Farhod va Shirin"],
      ["Romandagi eng yorqin satirik obraz kim?", "Solih maxdum", "Anvar", "Sultonali", "Ra'no"],
      ["Roman voqealari qaysi davlatda kechadi?", "Qo'qon xonligi", "Buxoro amirligi", "Xiva xonligi", "Temuriylar davlati"],
      ["Voqealar qaysi xon hukmronligi davrida bo'lib o'tadi?", "Xudoyorxon", "Umarxon", "Amir Haydar", "Muhammad Rahimxon"],
      ["Romanda «mehrobdagi chayon» deb kim nazarda tutilgan?", "Mulla Abdurahmon", "Solih maxdum", "Sultonali", "Muhammad Rajabbek"],
      ["Anvar xon huzuriga kimni qutqarish uchun boradi?", "Sultonali", "Mulla Abdurahmon", "Solih maxdum", "Nasim"],
      ["Roman qaysi yili yozib tugatilgan?", "1928", "1922", "1936", "1945"],
      ["Abdulla Qodiriyning «Mehrobdan chayon»dan oldin yozgan romani qaysi?", "«O'tkan kunlar»", "«Kecha va kunduz»", "«Qutlug' qon»", "«Sarob»"],
    ],
  },
  qutlug: {
    nom: "«Qutlug' qon»", belgi: "🩸", izoh: "Oybek romani",
    savollar: [
      ["«Qutlug' qon» romanining muallifi kim?", "Oybek", "Abdulla Qodiriy", "G'afur G'ulom", "Said Ahmad"],
      ["Romanning bosh qahramoni kim?", "Yo'lchi", "Anvar", "Otabek", "Hoshimjon"],
      ["Yo'lchining sevgilisi kim?", "Gulnor", "Kumush", "Ra'no", "Zebi"],
      ["Yo'lchining boy tog'asi kim?", "Mirzakarimboy", "Akbarali mingboshi", "Solih maxdum", "Sariboy"],
      ["Gulnorni ikkinchi xotinlikka olgan kishi kim?", "Mirzakarimboy", "Yo'lchi", "Abdishukur", "Yormat"],
      ["Romanda qaysi yildagi xalq qo'zg'oloni tasvirlangan?", "1916", "1905", "1917", "1924"],
      ["Roman qaysi yili nashr etilgan?", "1940", "1928", "1936", "1950"],
      ["«Qutlug' qon»ning davomi bo'lgan roman qaysi?", "«Ulug' yo'l»", "«Navoiy»", "«Kecha va kunduz»", "«Mehrobdan chayon»"],
      ["Oybekning to'liq ismi qanday?", "Muso Toshmuhammad o'g'li", "Abdulla Qodiriy", "Abdulhamid Sulaymon o'g'li", "G'afur G'ulom"],
      ["Oybek buyuk shoir haqida yozgan tarixiy roman qaysi?", "«Navoiy»", "«Yulduzli tunlar»", "«Boburnoma»", "«Alpomish»"],
    ],
  },
  sariqdev: {
    nom: "«Sariq devni minib»", belgi: "🧢", izoh: "Xudoyberdi To'xtaboyev",
    savollar: [
      ["«Sariq devni minib» asarining muallifi kim?", "Xudoyberdi To'xtaboyev", "G'afur G'ulom", "Anvar Obidjon", "Hakim Nazir"],
      ["Asarning bosh qahramoni kim?", "Hoshimjon", "Yo'lchi", "Anvar", "Omonboy"],
      ["Hoshimjonning sarguzashtlarida yordam bergan sehrli narsa nima?", "Qalpoqcha", "Uzuk", "Gilam", "Tayoq"],
      ["Hoshimjon nechanchi sinf o'quvchisi?", "6-sinf", "3-sinf", "9-sinf", "11-sinf"],
      ["O'zini avliyodek tabib qilib ko'rsatgan firibgar kim?", "Yong'oq qori", "Akrom qovunchi", "Orifjon", "Hayitvoy"],
      ["Onasiga odamlarni aldashda yordam bergan sinfdosh kim?", "Mirobiddinxo'ja", "Orifjon", "Hayitvoy", "Akrom qovunchi"],
      ["Hoshimjon birinchi do'stlashgan odam kim?", "Hayitvoy", "Yong'oq qori", "Uzunquloq", "Mirobiddinxo'ja"],
      ["Hoshimjon firibgar tabiblarni qanday fosh qiladi?", "Sehrli qalpoqchani kiyib", "Militsiyaga xat yozib", "Gazetaga maqola yozib", "Otasiga aytib"],
    ],
  },
  shumbola: {
    nom: "«Shum bola»", belgi: "😜", izoh: "G'afur G'ulom qissasi",
    savollar: [
      ["«Shum bola» asarining muallifi kim?", "G'afur G'ulom", "Abdulla Qahhor", "Xudoyberdi To'xtaboyev", "Oybek"],
      ["«Shum bola» qanday janrdagi asar?", "Qissa", "Doston", "G'azal", "Drama"],
      ["Asarning dastlabki nomi qanday bo'lgan?", "«Dovdirash»", "«Ayyor bola»", "«Sarguzasht»", "«Toshkent bolasi»"],
      ["Asar birinchi marta qaysi yili nashr etilgan?", "1936", "1925", "1945", "1962"],
      ["Shum bola qaysi shaharning mahallasida yashaydi?", "Toshkent", "Samarqand", "Buxoro", "Qo'qon"],
      ["Shum bola yolg'onlari bilan mot qoldirgan ziqna boy kim?", "Sariboy", "Mirzakarimboy", "Akbarali mingboshi", "Solih maxdum"],
      ["Asar qahramonining ismi asarda qanday berilgan?", "Ismi aytilmaydi — «Shum bola»", "Omonboy", "Hoshimjon", "Yo'lchi"],
    ],
  },
  bobur: {
    nom: "«Boburnoma»", belgi: "🏹", izoh: "Zahiriddin Muhammad Bobur",
    savollar: [
      ["«Boburnoma» asarining muallifi kim?", "Zahiriddin Muhammad Bobur", "Alisher Navoiy", "Mirzo Ulug'bek", "Amir Temur"],
      ["Bobur qaysi shaharda tug'ilgan?", "Andijon", "Samarqand", "Hirot", "Kobul"],
      ["Bobur qaysi yili tug'ilgan?", "1483", "1441", "1501", "1526"],
      ["Boburning otasi kim?", "Umarshayx Mirzo", "Husayn Boyqaro", "Shayboniyxon", "Mirzo Ulug'bek"],
      ["Bobur Hindistonda qaysi sulolaga asos solgan?", "Boburiylar", "Temuriylar", "Shayboniylar", "Somoniylar"],
      ["Bobur Ibrohim Lo'diy ustidan g'alaba qozongan Panipat jangi qaysi yili bo'lgan?", "1526", "1483", "1504", "1530"],
      ["Bobur qaysi yili vafot etgan?", "1530", "1526", "1501", "1555"],
      ["Bobur qayerda dafn etilgan?", "Kobul", "Andijon", "Dehli", "Samarqand"],
      ["«Boburnoma» qanday janrdagi asar?", "Memuar (xotiralar)", "Doston", "G'azallar to'plami", "Roman"],
      ["«Boburnoma» qaysi tilda yozilgan?", "Turkiy (eski o'zbek) tilida", "Fors tilida", "Arab tilida", "Hind tilida"],
    ],
  },
  kim: {
    nom: "Kim yozgan?", belgi: "✍️", izoh: "Asarni muallifi bilan moslang", aralash: true,
    // [asar, muallif] — variantlar boshqa mualliflardan olinadi
    juftlar: [
      ["«Shum bola»", "G'afur G'ulom"], ["«Sen yetim emassan» she'ri", "G'afur G'ulom"],
      ["«Sariq devni minib»", "Xudoyberdi To'xtaboyev"], ["«Dunyoning ishlari»", "O'tkir Hoshimov"],
      ["«Ikki eshik orasi»", "O'tkir Hoshimov"], ["«Yulduzli tunlar»", "Pirimqul Qodirov"],
      ["«Navoiy» romani", "Oybek"], ["«Qutlug' qon»", "Oybek"], ["«Sarob»", "Abdulla Qahhor"],
      ["«Kelinlar qo'zg'aloni»", "Said Ahmad"], ["«Mehrobdan chayon»", "Abdulla Qodiriy"],
      ["«Boburnoma»", "Zahiriddin Muhammad Bobur"], ["«Shaytanat»", "Tohir Malik"],
      ["O'zbekiston davlat madhiyasi so'zlari", "Abdulla Oripov"], ["«O'zbegim» qasidasi", "Erkin Vohidov"],
      ["«Ruhlar isyoni» dostoni", "Erkin Vohidov"], ["«Oq kema»", "Chingiz Aytmatov"],
      ["«Padarkush»", "Mahmudxo'ja Behbudiy"], ["«Abulfayzxon»", "Abdurauf Fitrat"], ["«Kecha va kunduz»", "Cho'lpon"],
      // O'zbek mumtoz va zamonaviy adabiyoti
      ["«O'tkan kunlar»", "Abdulla Qodiriy"], ["«Xamsa»", "Alisher Navoiy"], ["«Mahbub ul-qulub»", "Alisher Navoiy"],
      ["«Lison ut-tayr»", "Alisher Navoiy"], ["«Devonu lug'otit turk»", "Mahmud Koshg'ariy"], ["«Qutadg'u bilig»", "Yusuf Xos Hojib"],
      ["«Hibat ul-haqoyiq»", "Ahmad Yugnakiy"], ["«Shajarayi turk»", "Abulg'ozi Bahodirxon"], ["«Ulug'bek xazinasi»", "Odil Yoqubov"],
      ["«Diyonat»", "Odil Yoqubov"], ["«Ufq»", "Said Ahmad"], ["«Otamdan qolgan dalalar»", "Tog'ay Murod"],
      ["«Bahor qaytmaydi»", "O'tkir Hoshimov"], ["«Daftar hoshiyasidagi bitiklar»", "O'tkir Hoshimov"], ["«Yodgor» qissasi", "G'afur G'ulom"],
      ["«Sinchalak»", "Abdulla Qahhor"], ["«O'g'ri» hikoyasi", "Abdulla Qahhor"], ["«Bemor» hikoyasi", "Abdulla Qahhor"],
      ["«Zaharli hayot»", "Hamza Hakimzoda Niyoziy"], ["«Maysaraning ishi»", "Hamza Hakimzoda Niyoziy"], ["«Avlodlar dovoni»", "Pirimqul Qodirov"],
      ["«Jamila»", "Chingiz Aytmatov"], ["«Shohnoma»", "Abulqosim Firdavsiy"],
      // Jahon adabiyoti
      ["«Jinoyat va jazo»", "Fyodor Dostoyevskiy"], ["«Urush va tinchlik»", "Lev Tolstoy"], ["«Anna Karenina»", "Lev Tolstoy"],
      ["«Hamlet»", "Uilyam Shekspir"], ["«Romeo va Julyetta»", "Uilyam Shekspir"], ["«Xorlanganlar»", "Viktor Gyugo"],
      ["«Parij Bibi Maryam ibodatxonasi»", "Viktor Gyugo"], ["«Don Kixot»", "Migel de Servantes"], ["«Chol va dengiz»", "Ernest Xeminguey"],
      ["«Kichkina shahzoda»", "Antuan de Sent-Ekzyuperi"], ["«Alkimyogar»", "Paulu Koelyu"], ["«1984»", "Jorj Oruell"],
      ["«Garri Potter» turkumi", "Joan Rouling"], ["«Robinzon Kruzo»", "Daniel Defo"], ["«Gulliverning sayohatlari»", "Jonatan Svift"],
      ["«Faust»", "Iogann Volfgang Gyote"], ["«Ona» romani", "Maksim Gorkiy"], ["«Tom Soyerning sarguzashtlari»", "Mark Tven"],
      ["«Yevgeniy Onegin»", "Aleksandr Pushkin"], ["«O'lik jonlar»", "Nikolay Gogol"], ["«Usta va Margarita»", "Mixail Bulgakov"],
      ["«Ilohiy komediya»", "Dante Aligyeri"], ["«Oliver Tvist»", "Charlz Dikkens"], ["«Uch mushketyor»", "Aleksandr Dyuma"],
      ["«Monte-Kristo grafi»", "Aleksandr Dyuma"], ["«Martin Iden»", "Jek London"], ["«Iliada»", "Gomer"], ["«Yuz yillik tanholik»", "Gabriel Garsia Markes"],
    ],
  },
  joy: {
    nom: "Qayerda tug'ilgan?", belgi: "📍", izoh: "Adib va olimlarning tug'ilgan joyi", aralash: true,
    shablon: "{0} qayerda tug'ilgan?",
    // [shaxs, tug'ilgan joy] — variantlar boshqa joylardan olinadi
    juftlar: [
      ["Alisher Navoiy", "Hirot"], ["Zahiriddin Muhammad Bobur", "Andijon"], ["Amir Temur", "Kesh (Shahrisabz)"], ["Mirzo Ulug'bek", "Sultoniya (Eron)"],
      ["Abu Ali ibn Sino", "Afshona (Buxoro yaqinida)"], ["Abu Rayhon Beruniy", "Kat (Xorazm)"], ["Imom al-Buxoriy", "Buxoro"],
      ["Yusuf Xos Hojib", "Bolasog'un"], ["Abdulla Qodiriy", "Toshkent"], ["Cho'lpon", "Andijon"], ["Oybek", "Toshkent"],
      ["Abdulla Qahhor", "Qo'qon"], ["Hamza Hakimzoda Niyoziy", "Qo'qon"], ["Mahmudxo'ja Behbudiy", "Samarqand"], ["Abdurauf Fitrat", "Buxoro"],
      ["Furqat", "Qo'qon"], ["Uvaysiy", "Marg'ilon"], ["Ogahiy", "Xiva"], ["Erkin Vohidov", "Oltiariq"], ["Abdulla Oripov", "Koson"],
      ["Fyodor Dostoyevskiy", "Moskva"], ["Aleksandr Pushkin", "Moskva"], ["Lev Tolstoy", "Yasnaya Polyana"], ["Uilyam Shekspir", "Stratford"],
      ["Viktor Gyugo", "Bezanson"], ["Iogann Volfgang Gyote", "Frankfurt"], ["Dante Aligyeri", "Florensiya"], ["Chingiz Aytmatov", "Sheker (Talas)"],
      ["Ernest Xeminguey", "Ouk-Park (Chikago yaqinida)"],
    ],
  },
  qahramon: {
    nom: "Qahramon qaysi asardan?", belgi: "🎭", izoh: "Qahramonni asari bilan moslang", aralash: true,
    shablon: "{0} — qaysi asar qahramoni?",
    // [qahramon, asar] — variantlar boshqa asarlardan olinadi
    juftlar: [
      ["Otabek", "«O'tkan kunlar»"], ["Kumush", "«O'tkan kunlar»"], ["Yusufbek hoji", "«O'tkan kunlar»"], ["Homid", "«O'tkan kunlar»"],
      ["Anvar va Ra'no", "«Mehrobdan chayon»"], ["Solih maxdum", "«Mehrobdan chayon»"],
      ["Yo'lchi", "«Qutlug' qon»"], ["Gulnor", "«Qutlug' qon»"], ["Mirzakarimboy", "«Qutlug' qon»"],
      ["Zebi", "«Kecha va kunduz»"], ["Akbarali mingboshi", "«Kecha va kunduz»"],
      ["Hoshimjon", "«Sariq devni minib»"], ["Yong'oq qori", "«Sariq devni minib»"],
      ["Barchin", "«Alpomish»"], ["Qorajon", "«Alpomish»"], ["Sariboy", "«Shum bola»"],
      ["Farhod", "«Farhod va Shirin»"], ["Majnun", "«Layli va Majnun»"], ["Iskandar", "«Saddi Iskandariy»"],
      ["Raskolnikov", "«Jinoyat va jazo»"], ["Jan Valjan", "«Xorlanganlar»"], ["Kvazimodo", "«Parij Bibi Maryam ibodatxonasi»"],
      ["Sancho Pansa", "«Don Kixot»"], ["Ofeliya", "«Hamlet»"], ["Natasha Rostova", "«Urush va tinchlik»"], ["Pyer Bezuxov", "«Urush va tinchlik»"],
      ["Levin", "«Anna Karenina»"], ["Germiona Greynjer", "«Garri Potter»"], ["Juma (Robinzonning hamrohi)", "«Robinzon Kruzo»"],
      ["Tom Soyer", "«Tom Soyerning sarguzashtlari»"], ["D'Artanyan", "«Uch mushketyor»"], ["Edmon Dantes", "«Monte-Kristo grafi»"],
      ["Voland", "«Usta va Margarita»"], ["Chichikov", "«O'lik jonlar»"], ["Tatyana Larina", "«Yevgeniy Onegin»"],
      ["Pavel Vlasov", "«Ona»"], ["Daniyar", "«Jamila»"], ["Mo'min bobo", "«Oq kema»"], ["Mefistofel", "«Faust»"],
    ],
  },
};
// ---------- Sayt ma'lumotlaridan hosil qilinadigan mavzular (MUALLIFLAR, IQTIBOSLAR) ----------
// Bir-biriga yaqin javoblar bir savolda variant bo'lmaydi (ikkalasi ham to'g'ri bo'lib qolmasin)
const YAQIN_JAVOBLAR = [["O'rta Osiyo", "O'zbekiston"], ["Qadimgi Rim", "Italiya"], ["Gonkong", "Xitoy"], ["Faylasuf", "Olim"], ["Shoir", "Yozuvchi"], ["Davlat arbobi", "Jamoat arbobi"]];
const yaqinmi = (a, b) => a === b || YAQIN_JAVOBLAR.some((g) => g.includes(a) && g.includes(b));
function maydonSavollari(maydon, shablon, matn = (x) => t(x)) {
  const qiymatlar = [...new Set(Object.values(MUALLIFLAR).map((a) => a[maydon]).filter(Boolean))];
  return Object.keys(MUALLIFLAR).filter((k) => MUALLIFLAR[k][maydon]).map((k) => {
    const togri = MUALLIFLAR[k][maydon];
    const xato = aralashtir(qiymatlar.filter((x) => !yaqinmi(x, togri)), Math.random).slice(0, 3);
    return [t(shablon, { n: muallifNomi(k) }), matn(togri), ...xato.map(matn)];
  }).filter((q) => q.length === 5);
}
const ASRLAR = [-6, -5, -4, -3, 1, 2, 11, 14, 15, 16, 17, 18, 19, 20, 21];
function asrSavollari() {
  return Object.keys(MUALLIFLAR).filter((k) => MUALLIFLAR[k].davr).map((k) => {
    const d = MUALLIFLAR[k].davr;
    // Yaqin asrlar — topish oson bo'lmasin
    // Qo'shni asr ham to'g'ri bo'lib qolishi mumkin (masalan, 1749–1832) — kamida 2 asr uzoqdagilar
    const xato = ASRLAR.filter((x) => Math.abs(x - d) >= 2 && !(d === 1 && x === -1) && !(d === -1 && x === 1)).map((x) => ({ x, b: Math.abs(x - d) + Math.random() * 4 })).sort((a, b) => a.b - b.b).slice(0, 3).map((o) => o.x);
    return [t("{n} qaysi asrda yashagan?", { n: muallifNomi(k) }), davrMatni(d), ...xato.map(davrMatni)];
  });
}
const ASAR_NOMI = /«[^»]+»|“[^”]+”|"[^"]+"/;
const asarMaydoni = (q) => (TIL !== "uz" && q["asar_" + TIL]) || q.asar || "";
function manbaSavollari() {
  // Faqat asar nomi qo'shtirnoq ichida bo'lgan iqtiboslar (nutq, maktub kabilar emas); nom tanlangan tilda
  const asarlar = IQTIBOSLAR.filter((q) => /«[^»]+»/.test(q.asar || "") && ASAR_NOMI.test(asarMaydoni(q)) && MUALLIFLAR[q.muallif]);
  const nom = (q) => asarMaydoni(q).match(ASAR_NOMI)[0];
  const hammasi = [...new Set(asarlar.map(nom))];
  return asarlar.map((q) => {
    const togri = nom(q);
    const matn = iqtibosMatni(q);
    return [t("«{q}» — bu iqtibos qaysi asardan?", { q: matn.length > 160 ? matn.slice(0, 157) + "…" : matn }), togri,
      ...aralashtir(hammasi.filter((x) => x !== togri), Math.random).slice(0, 3)];
  });
}
Object.assign(ADABIYOT_MAVZULARI, {
  asr: { nom: "Qaysi asrda yashagan?", belgi: "⏳", izoh: "Mashhur shaxslar davri", yarat: asrSavollari },
  yurt: { nom: "Qaysi yurtdan?", belgi: "🌍", izoh: "Mashhur shaxslarning vatani", yarat: () => maydonSavollari("yurt", "{n} qaysi yurtdan?") },
  manba: { nom: "Iqtibos qaysi asardan?", belgi: "📜", izoh: "Iqtibosni asari bilan moslang", yarat: manbaSavollari },
  kasb: { nom: "Kim bo'lgan?", belgi: "🧑‍🎓", izoh: "Shoir, olim, faylasuf yoki sportchi?", yarat: () => maydonSavollari("kasb", "{n} kim bo'lgan?") },
});

// ---------- Qo'shimcha yo'nalishlar: tug'ilgan yil, xronologiya, ortiqcha, taxallus, asar boshlanishi, maqollar ----------
// Tug'ilgan yil MUALLIFLAR[].yillar dan: «1441–1501», «1947-yilda tug'ilgan», «mil. av. 384–322»
function tugilganYil(a) {
  const r = /^(mil\. av\. )?(\d{1,4})(?=[–\- ])/.exec((a && a.yillar) || "");
  return r ? (r[1] ? -Number(r[2]) : Number(r[2])) : null;
}
const yilMatni = (y) => (y < 0 ? t("mil. av. {y}-yil", { y: -y }) : String(y));
function yilSavollari() {
  return Object.keys(MUALLIFLAR).map((k) => [k, tugilganYil(MUALLIFLAR[k])]).filter(([, y]) => y && y > 900).map(([k, y]) => {
    const xato = aralashtir([-40, -27, -18, -11, -6, -3, 4, 7, 12, 19, 25, 33, 45], Math.random)
      .map((d) => y + d).filter((x) => x <= 2010).slice(0, 3);
    return [t("{n} qaysi yili tug'ilgan?", { n: muallifNomi(k) }), String(y), ...xato.map(String)];
  }).filter((q) => q.length === 5);
}
function xronologiyaSavollari() {
  const r = Object.keys(MUALLIFLAR).map((k) => ({ k, y: tugilganYil(MUALLIFLAR[k]) })).filter((x) => x.y !== null);
  const savollar = [];
  for (let n = 0; n < 40 && savollar.length < 15; n++) {
    const tanlangan = [];
    for (const x of aralashtir(r, Math.random)) {
      // Har ikki shaxs orasida kamida 25 yil — bahsli savol bo'lmasin
      if (tanlangan.every((y) => Math.abs(y.y - x.y) >= 25)) tanlangan.push(x);
      if (tanlangan.length === 4) break;
    }
    if (tanlangan.length < 4) continue;
    const eng = tanlangan.reduce((a, b) => (b.y < a.y ? b : a));
    savollar.push([t("Ulardan qaysi biri eng avval tug'ilgan?"), muallifNomi(eng.k),
      ...tanlangan.filter((x) => x !== eng).map((x) => muallifNomi(x.k))]);
  }
  return savollar;
}
// «Kim ortiqcha?» — uchtasi bir sohadan, bittasi boshqa. Bir necha sohada tanilganlar (Navoiy — shoir ham, davlat arbobi ham) qatnashmaydi.
const ORTIQCHA_SOHALAR = { adib: ["Shoir", "Yozuvchi"], olim: ["Olim", "Faylasuf"], sportchi: ["Sportchi"], arbob: ["Davlat arbobi", "Jamoat arbobi"], sanat: ["Rassom", "Musiqachi", "Aktyor", "Raqqosa"] };
const ORTIQCHA_NOMI = { adib: "shoir yoki yozuvchi", olim: "olim yoki faylasuf", sportchi: "sportchi", arbob: "davlat yoki jamoat arbobi", sanat: "san'at ahli" };
const KOP_SOHALI = ["Alisher Navoiy", "Zahiriddin Bobur", "Mirzo Ulug'bek", "Mark Avreliy", "Leonardo da Vinchi", "Iogann Gyote", "Abdulla Avloniy", "Uinston Cherchill", "Seneka", "Ibn Sino", "Blez Paskal"];
function ortiqchaSavollari() {
  const soha = (k) => Object.keys(ORTIQCHA_SOHALAR).find((s) => ORTIQCHA_SOHALAR[s].includes(MUALLIFLAR[k].kasb));
  const r = Object.keys(MUALLIFLAR).filter((k) => !KOP_SOHALI.includes(k) && soha(k));
  const savollar = [];
  for (let n = 0; n < 15; n++) {
    const s = aralashtir(["adib", "olim", "sportchi", "arbob", "adib", "olim"], Math.random)[0];
    const uch = aralashtir(r.filter((k) => soha(k) === s), Math.random).slice(0, 3);
    const tashqi = aralashtir(r.filter((k) => soha(k) !== s), Math.random)[0];
    if (uch.length < 3 || !tashqi) continue;
    savollar.push([t("Uchtasi — {s}. Kim ortiqcha?", { s: t(ORTIQCHA_NOMI[s]) }), muallifNomi(tashqi), ...uch.map(muallifNomi)]);
  }
  return savollar;
}
Object.assign(ADABIYOT_MAVZULARI, {
  yil: { nom: "Qaysi yili tug'ilgan?", belgi: "🎂", izoh: "Mashhur shaxslarning tug'ilgan yili", yarat: yilSavollari },
  xronologiya: { nom: "Kim avvalroq?", belgi: "🕰", izoh: "To'rt shaxsdan eng avval tug'ilganini toping", yarat: xronologiyaSavollari },
  ortiqcha: { nom: "Kim ortiqcha?", belgi: "🧩", izoh: "Uchtasi bir sohadan — bittasi begona", yarat: ortiqchaSavollari },
  taxallus: {
    nom: "Taxallus ortida kim?", belgi: "🖋", izoh: "Adiblarning asl ismini toping", aralash: true,
    shablon: "«{0}» taxallusi ortidagi asl ism?",
    // [taxallus, asl ism]
    juftlar: [
      ["Cho'lpon", "Abdulhamid Sulaymon o'g'li Yunusov"], ["Oybek", "Muso Toshmuhammad o'g'li"], ["Fitrat", "Abdurauf Abdurahim o'g'li"],
      ["Julqunboy", "Abdulla Qodiriy"], ["Uyg'un", "Rahmatulla Otaqo'ziyev"], ["Muqimiy", "Muhammad Aminxo'ja"],
      ["Furqat", "Zokirjon Xolmuhammad o'g'li"], ["Ogahiy", "Muhammadrizo Erniyozbek o'g'li"], ["Nodira", "Mohlaroyim"],
      ["Uvaysiy", "Jahonotin"], ["Mashrab", "Boborahim"], ["Zavqiy", "Ubaydulla Solih o'g'li"],
      ["Mark Tven", "Samuel Klemens"], ["Jorj Oruell", "Erik Bleyr"], ["Maksim Gorkiy", "Aleksey Peshkov"],
      ["Lyuis Kerroll", "Charlz Dodjson"], ["Volter", "Fransua-Mari Arue"], ["Molyer", "Jan-Batist Poklen"],
      ["Stendal", "Mari-Anri Beyl"], ["Jorj Sand", "Avrora Dyupen"], ["O. Genri", "Uilyam Sidni Porter"],
      ["Anna Axmatova", "Anna Gorenko"], ["Pablo Neruda", "Rikardo Neftali Reyes"], ["Andrey Beliy", "Boris Bugayev"],
    ],
  },
  boshlanish: {
    nom: "Asar qanday boshlanadi?", belgi: "📖", izoh: "Birinchi jumladan asarni toping", aralash: true,
    shablon: "«{0}» — bu qaysi asarning birinchi jumlasi?",
    // [birinchi jumla (o'zbekcha tarjima), asar]
    juftlar: [
      ["Barcha baxtli oilalar bir-biriga o'xshaydi, har bir baxtsiz oila esa o'zicha baxtsiz.", "«Anna Karenina»"],
      ["Meni Ismoil deb atang.", "«Mobi Dik»"],
      ["Aprelning sovuq, charaqlagan kuni edi, soatlar o'n uchni urardi.", "«1984»"],
      ["Bu zamonlarning eng yaxshisi edi, bu zamonlarning eng yomoni edi…", "«Ikki shahar qissasi»"],
      ["Bir kuni ertalab Gregor Zamza notinch tushlardan uyg'onib, to'shagida dahshatli hasharotga aylanib qolganini ko'rdi.", "«Evrilish»"],
      ["Bugun onam o'ldi. Balki kechadir, bilmayman.", "«Begona»"],
      ["Ko'p yillar o'tib, otib tashlanish oldidan polkovnik Aureliano Buendia otasi uni muzni ko'rgani olib borgan o'sha olis kunni eslaydi.", "«Yuz yillik tanholik»"],
      ["Yer ostidagi bir inda bir hobbit yashardi.", "«Hobbit»"],
      ["La Manchaning nomini eslashni istamaganim bir qishlog'ida yaqindagina bir idalgo yashardi…", "«Don Kixot»"],
      ["Olti yoshligimda bir kitobda ajoyib rasmni ko'rgan edim.", "«Kichkina shahzoda»"],
      ["Privet Drayv ko'chasidagi to'rtinchi uyda yashovchi janob va xonim Dursllar o'zlarining mutlaqo oddiy odamlar ekanidan faxrlanishardi.", "«Garri Potter va falsafa toshi»"],
      ["U Golfstrimda qayiqda yolg'iz baliq ovlaydigan chol edi; mana sakson to'rt kundirki, u birorta ham baliq tutolmagan edi.", "«Chol va dengiz»"],
      ["Men 1632-yilda York shahrida tug'ildim.", "«Robinzon Kruzo»"],
      ["Iyul oyining boshida, nihoyatda issiq kunlarning birida, kechqurun bir yigit ijaraga olgan xonachasidan ko'chaga chiqdi.", "«Jinoyat va jazo»"],
      ["Bahorning g'oyat issiq kunlaridan birida, kun botar paytida, Moskvadagi Patriarx hovuzlari bo'yida ikki fuqaro paydo bo'ldi.", "«Usta va Margarita»"],
      ["Amakim eng halol qoidalarga amal qilardi…", "«Yevgeniy Onegin»"],
      ["Ey ma'buda, Pelid Axillesning g'azabini kuylagin…", "«Iliada»"],
      ["Umr yo'limning yarmiga yetganda, o'zimni qorong'i o'rmonda ko'rdim…", "«Ilohiy komediya»"],
      ["Yigitning ismi Santyago edi.", "«Alkimyogar»"],
    ],
  },
  maqol: {
    nom: "Maqolni davom ettiring", belgi: "🗣", izoh: "Xalq maqollari va hikmatlari", aralash: true,
    shablon: "«{0} …» — maqolni davom ettiring",
    // [boshi, davomi]
    juftlar: [
      ["Yetti o'lchab,", "bir kes"], ["Tomchi-tomchi", "ko'l bo'lur"], ["Ko'z qo'rqoq,", "qo'l botir"],
      ["Yaxshidan bog' qoladi,", "yomondan — dog'"], ["Bilmaganni so'rab o'rgangan — olim,", "orlanib so'ramagan — o'ziga zolim"],
      ["Birlashgan o'zar,", "birlashmagan to'zar"], ["Bir yigitga", "yetmish hunar oz"], ["Ko'rpangga qarab", "oyoq uzat"],
      ["Avval o'yla,", "keyin so'yla"], ["Bugungi ishni", "ertaga qo'yma"], ["Suv keltirgan bir xor,", "ko'za sindirgan aziz"],
      ["Do'st achitib gapirar,", "dushman — kuldirib"], ["Ilm olish —", "igna bilan quduq qazish"], ["Mehnatning tagi —", "rohat"],
      ["Sabrning tagi —", "sariq oltin"], ["Oz-oz o'rganib dono bo'lur,", "qatra-qatra yig'ilib daryo bo'lur"], ["Qo'shning tinch —", "sen tinch"],
      ["Hunarli kishi", "xor bo'lmas"], ["Yaxshi gap bilan", "ilon inidan chiqar"], ["Ota rozi —", "Xudo rozi"],
      ["Shoshgan qiz", "erga yolchimas"], ["O'zingga ravo ko'rmaganni", "o'zgaga ravo ko'rma"], ["Kattaga hurmatda,", "kichikka izzatda bo'l"],
      ["Ilmsiz bir yashar,", "ilmli ming yashar"], ["Mehmon", "otangdan ulug'"], ["Odobni", "odobsizdan o'rgan"],
    ],
  },
});

const ADABIYOT_SONIYA = 20, ADABIYOT_SAVOLLARI = 10;
let adab = null;

// Mavzudan savollar: aralashtirilgan tartib va variantlar
function adabiyotSavollari(k) {
  const mv = ADABIYOT_MAVZULARI[k];
  let savollar;
  if (mv.yarat) savollar = mv.yarat();
  else if (mv.aralash) {
    const mualliflar = [...new Set(mv.juftlar.map((j) => j[1]))];
    savollar = mv.juftlar.map(([asar, muallif]) => [mv.shablon ? mv.shablon.replace("{0}", asar) : `${asar} — kimning asari?`, muallif,
      ...aralashtir(mualliflar.filter((x) => x !== muallif), Math.random).slice(0, 3)]);
  } else savollar = mv.savollar;
  return aralashtir(savollar, Math.random).slice(0, ADABIYOT_SAVOLLARI)
    .map(([savol, togri, ...xato]) => ({ savol, togri, variantlar: aralashtir([togri, ...xato], Math.random) }));
}

// Viktorina sahifasidagi bo'lim: mavzular ro'yxati
function adabiyotBolimi() {
  const q = yarat("div", "adabiyot-bolim");
  q.append(yarat("h3", "bolim-sarlavha", "📚 Maktab dasturi bo'yicha"),
    yarat("p", "kichik-matn markaz", "Asarlar, qahramonlar va mualliflar — imtihon va olimpiadaga tayyorgarlik uchun"));
  const panjara = yarat("div", "adabiyot-panjara");
  Object.entries(ADABIYOT_MAVZULARI).forEach(([k, mv]) => {
    const b = yarat("button", "adabiyot-karta"); b.type = "button";
    const rekord = xotiradanOl("sitataAdabiyot_" + k, null);
    const son = mv.yarat ? mv.yarat().length : mv.aralash ? mv.juftlar.length : mv.savollar.length;
    b.append(yarat("span", "adabiyot-belgi", mv.belgi), yarat("b", "", mv.nom), yarat("small", "", mv.izoh),
      yarat("span", "adabiyot-son", rekord !== null ? `Eng yaxshi: ${rekord} / ${Math.min(son, ADABIYOT_SAVOLLARI)}` : `${Math.min(son, ADABIYOT_SAVOLLARI)} ta savol`));
    b.addEventListener("click", () => adabiyotniBoshla(k));
    panjara.appendChild(b);
  });
  q.appendChild(panjara);
  return q;
}

function adabiyotniBoshla(k) {
  adab = { k, savollar: adabiyotSavollari(k), i: 0, ball: 0, togri: 0 };
  adabiyotSavoli();
}

function adabiyotSavoli() {
  const s = $(adab.sahifaId || "viktorinaSahifa");
  const sv = adab.savollar[adab.i];
  s.innerHTML = "";
  const yuqori = yarat("div", "vik-yuqori");
  const belgi = adab.belgi || (ADABIYOT_MAVZULARI[adab.k] || {}).belgi || "❓";
  yuqori.append(yarat("span", "", `${belgi} Savol ${adab.i + 1} / ${adab.savollar.length}`), yarat("span", "", `${adab.ball} ball`));
  const chiziq = yarat("div", "vik-vaqt"); const tolgan = yarat("span"); chiziq.appendChild(tolgan);
  const k = yarat("article", "iqtibos-karta adabiyot-savol");
  k.appendChild(yarat("p", "", sv.savol));
  s.append(yuqori, chiziq, k);

  const variantlar = yarat("div", "vik-variantlar adabiyot-variantlar");
  const SONIYA = adab.soniya || ADABIYOT_SONIYA;
  let berildi = false, qolgan = SONIYA;
  const boshlangan = Date.now();
  const javob = (tanlangan) => {
    if (berildi) return;
    berildi = true;
    clearInterval(viktorinaTaymeri);
    if (tanlangan === sv.togri) { adab.togri++; adab.ball += 10 + Math.max(0, Math.ceil(qolgan / 2)); }
    if (adab.javobda) adab.javobda(sv, tanlangan === sv.togri);
    [...variantlar.children].forEach((b) => {
      b.disabled = true;
      if (b.dataset.v === sv.togri) b.classList.add("togri");
      else if (b.dataset.v === tanlangan) b.classList.add("xato");
    });
    yuqori.lastChild.textContent = `${adab.ball} ball`;
    setTimeout(() => { adab.i++; if (adab.i < adab.savollar.length) adabiyotSavoli(); else (adab.yakun || adabiyotYakuni)(); }, tanlangan === sv.togri ? 1100 : 1900);
  };
  sv.variantlar.forEach((v, i) => {
    const b = yarat("button", "vik-variant"); b.type = "button"; b.dataset.v = v;
    b.append(yarat("span", "variant-harf", "ABCD"[i]), yarat("span", "", v));
    b.addEventListener("click", () => javob(v));
    variantlar.appendChild(b);
  });
  s.appendChild(variantlar);
  clearInterval(viktorinaTaymeri);
  viktorinaTaymeri = setInterval(() => {
    qolgan = SONIYA - (Date.now() - boshlangan) / 1000;
    tolgan.style.width = Math.max(0, (qolgan / SONIYA) * 100) + "%";
    tolgan.classList.toggle("oz", qolgan < 6);
    if (qolgan <= 0) javob(null);
  }, 100);
}

function adabiyotYakuni() {
  const s = $("viktorinaSahifa");
  const mv = ADABIYOT_MAVZULARI[adab.k];
  s.innerHTML = "";
  s.appendChild(yarat("h2", "sahifa-sarlavha", mv.nom));
  const kalit = "sitataAdabiyot_" + adab.k;
  const avvalgi = xotiradanOl(kalit, null);
  const rekord = avvalgi === null || adab.togri > avvalgi;
  if (rekord) xotiragaYoz(kalit, adab.togri);
  const n = adab.savollar.length, foiz = adab.togri / n;
  const quti = yarat("div", "vik-quti markaz");
  quti.append(yarat("p", "katta-belgi", foiz === 1 ? "🏆" : foiz >= 0.7 ? "🎉" : foiz >= 0.4 ? "👍" : "📖"),
    yarat("p", "katta-son", `${adab.togri} / ${n}`), yarat("p", "", "to'g'ri javob"),
    yarat("p", "", foiz === 1 ? "A'lo! Asarni juda yaxshi bilasiz." : foiz >= 0.7 ? "Yaxshi natija!" : foiz >= 0.4 ? "Yomon emas — yana bir bor urinib ko'ring." : "Asarni qayta o'qib chiqishni tavsiya qilamiz."),
    yarat("p", "eng-yaxshi", rekord && avvalgi !== null ? "Yangi rekord! ★" : avvalgi !== null ? `Eng yaxshi natijangiz: ${avvalgi} / ${n}` : `${adab.ball} ball`));
  const ballXabari = yarat("p", "kichik-matn");
  quti.appendChild(ballXabari);
  if (adab.ball > 0 && typeof viktorinaNatijasiniYoz === "function") viktorinaNatijasiniYoz(adab.ball, ballXabari);
  const qayta = yarat("button", "asosiy", "Qayta o'ynash"); qayta.type = "button";
  qayta.addEventListener("click", () => adabiyotniBoshla(adab.k));
  const boshqa = yarat("button", "ikkilamchi", "Boshqa mavzu"); boshqa.type = "button";
  boshqa.addEventListener("click", () => viktorinaBoshi());
  const nusxa = yarat("button", "ikkilamchi", "Natijani ulashish"); nusxa.type = "button";
  nusxa.addEventListener("click", async () => {
    const ok = await nusxaOl(`sitata.uz — ${mv.nom} viktorinasi: ${n} tadan ${adab.togri} ta to'g'ri! Siz ham sinab ko'ring: ${SAYT_MANZILI}#viktorina`);
    nusxa.textContent = ok ? "Nusxalandi ✓" : "Nusxa olinmadi";
  });
  quti.append(qayta, boshqa, nusxa);
  s.appendChild(quti);
}
