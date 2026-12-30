export function needsCertificate(title:string){
 const key=title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i')
 return /doktor|hekim|hemsire|hasta\s*(bak|refakat)|refakatci|(?:yasli|engelli|evde)\s*bak|avukat|hukuk|veteriner|fizyoter|psikolog|psikiyat|diyetisyen|paramedik|saglik|eczaci|disci|ambulans|anestezi|laborant|tibbi|elektrik|asansor|dogal\s*gaz|kaynakci|insaat|cati\b|vinc\b|kepce|forklift|muhendis|kombi|gaz tesisat|doctor|physician|caregiver|lawyer|nurse|dentist|electrician|patient care/.test(key)
}
