export const DOCTOR = {
  fullName: "Prof. Dr. İlknur Bostancı",
  title:
    "Çocuk Sağlığı ve Hastalıkları | Çocuk Alerjisi ve İmmünolojisi | Çocuk Göğüs Hastalıkları Uzmanı",
  shortTitle: "Çocuk Alerji ve İmmünoloji Uzmanı",
  bio: "Ankara'da 20 yılı aşan klinik deneyimi ile çocuklarda alerjik solunum yolu hastalıkları, astım, alerjik rinit ve gıda alerjisi alanlarında çalışmaktadır. Polen alerjisi tanısı ve takibinde, mevsimsel polen yoğunluğunun ve hava kalitesinin izlenmesi büyük önem taşımaktadır.",
  expertise: [
    "Çocuklarda mevsimsel alerjik rinit ve polen alerjisi",
    "Astım ve alerjik öksürük tanı/takibi",
    "Atopik dermatit ve gıda alerjisi",
    "İlaç alerjisi ve immünoterapi (aşı tedavisi)",
    "Tekrarlayan akciğer enfeksiyonları",
  ],
  message:
    "Polen alerjiniz olduğunu düşünüyor ya da çocuğunuzda bahar aylarında tekrarlayan hapşırma, burun akıntısı, göz kaşıntısı ve hırıltı gibi şikâyetler gözlemliyorsanız, polen yoğunluğunun yüksek olduğu günlerde önlem almak belirtileri belirgin biçimde hafifletebilir. Bu harita, Ankara'da yaşayan ailelerin günlük plan yaparken polen düzeyini kolayca takip edebilmesi için hazırlanmıştır.",
  contact: {
    clinicName: "Muayenehane",
    addressLine1: "Deniz Life Plaza, Mustafa Kemal Mah.",
    addressLine2: "2139. Sk. No:15 D:11",
    addressLine3: "06530 Çankaya / Ankara",
    fullAddress:
      "Deniz Life Plaza, Mustafa Kemal Mah., 2139. Sk. No:15 D:11, 06530 Çankaya/Ankara",
    phoneDisplay: "0530 245 42 26",
    phoneIntl: "+905302454226", // for tel: and wa.me links
    whatsappMessage:
      "Merhaba, Prof. Dr. İlknur Bostancı için randevu bilgisi almak istiyorum.",
    appointmentUrl:
      "https://www.doktortakvimi.com/ilknur-bostanci/cocuk-alerjisi-cocuk-gogus-hastaliklari-cocuk-immunolojisi/ankara",
    mapsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=Deniz+Life+Plaza+Mustafa+Kemal+2139.+Sk.+No%3A15+D%3A11+06530+%C3%87ankaya+Ankara",
    instagramUrl: "https://www.instagram.com/cocukalerjigogus/",
    facebookUrl: "https://www.facebook.com/cocukalerjigogus",
    googleRating: { score: 4.5, count: 218 },
    doktorTakvimiRating: { score: 5.0, count: 184 },
  },
} as const;

export type DoctorContact = typeof DOCTOR.contact;
