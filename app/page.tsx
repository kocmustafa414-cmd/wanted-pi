'use client';

import {Conversation,ChatContext,useInbox} from '../components/offer-chat'
import {JobList, Quote, ProfileField, ProfileHeader} from '../components/professional'
import {ProfessionFields, ServiceDetails} from '../components/service-profile';
import {MenuPanel,type Panel} from '../components/menu-panel';
import Listings, {LanguagePicker, usePreferences} from '../components/listings';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search, Briefcase, Bell, User, ChevronRight, FileText, Star, Home,
  Building2, Crown, Menu, X, ShieldCheck, CheckCircle, Ban, Wallet, Upload, BadgeCheck
} from 'lucide-react';

type Role = 'buyer' | 'provider' | 'admin' | null;
type Page = 'neoHome' | 'jobs' | 'offers' | 'notifications' | 'profile' | 'settings' | 'providerSettings' | 'serviceAdd' | 'providerHome' | 'adminHome';
type Lang = 'tr' | 'en';

type Service = {
  id: string;
  title: string;
  sector: string;
  icon: string;
  image?: string;
  trend?: boolean;
};

type RequestItem = {
  id: number;
  serviceId: string;
  title: string;
  sector: string;
  job: string;
  name: string;
  phone: string;
  location: string;
  budget: string;
  date: string;
  description: string;
  status: 'open' | 'offer_waiting' | 'provider_selected' | 'in_progress' | 'completed' | 'cancelled';
  demo?: boolean;
  owner?: 'demo' | 'me';
};

type OfferItem = {
  id: number;
  requestId: number;
  requestTitle: string;
  sector: string;
  job: string;
  providerName: string;
  phone: string;
  company: string;
  experience: string;
  certificate: string;
  price: string;
  message: string;
  status: 'pending' | 'selected' | 'ignored' | 'completed';
  feePaid: string;
};

type JobItem = {
  id: number;
  requestId: number;
  offerId: number;
  buyerKey: string;
  providerKey: string;
  title: string;
  providerName: string;
  company: string;
  price: string;
  status: 'started' | 'completed';
  startedAt: string;
  completedAt?: string;
};



type DocumentItem = {
  id: number;
  userKey: string;
  role: string;
  fullName: string;
  phone: string;
  company: string;
  profession: string;
  documentType: string;
  fileName: string;
  fileUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNote?: string;
  createdAt: string;
};

type ReviewItem = {
  id: number;
  jobId: number;
  providerKey: string;
  buyerKey: string;
  stars: number;
  comment: string;
  jobTitle: string;
  providerName: string;
  createdAt: string;
};

type EscrowStatus = 'pending_funding' | 'funded' | 'provider_assigned' | 'work_started' | 'work_completed' | 'customer_approved' | 'released' | 'disputed' | 'refunded';

type EscrowItem = {
  id: number;
  jobId: number;
  requestId: number;
  offerId: number;
  buyerKey: string;
  providerKey: string;
  amount: string;
  currency: string;
  paymentMethod: string;
  status: EscrowStatus;
  createdAt: string;
  fundedAt?: string;
  releasedAt?: string;
  disputedAt?: string;
};

type Profile = {
  fullName: string;
  phone: string;
  location: string;
  piWallet: string;
  company: string;
  profession: string;
  certificates: string;
  experience: string;
  about: string;
  services: string[];
};




const PI_DOMAIN_VALIDATION_KEY = '5d6aae9c8501a69ffca438a3612d8ee8b1fb3947ebfe2f5f301a376a13f1331c8434bb7755fe10a8564f0e71dcbc93972afd0fa6717d8050e0e8f8143436a87c';
const OFFER_FEE_PI = 0.314;
const DEMO_PI_TL = 35;
const OFFER_FEE_TL = Number((OFFER_FEE_PI * DEMO_PI_TL).toFixed(2));


const WANTED_APP_URL = 'https://wanted-pi-chi.vercel.app';
const WANTED_SHARE_TEXT = `🚀 Wanted.pi aktif!

Pi Browser ile aç:
${WANTED_APP_URL}

Destek için:
✅ Pi Browser’dan aç
✅ Giriş yap
✅ Uygulamada gezin
✅ Pi test ödeme ekranına kadar ilerle

wanted.pi domain claim desteği için teşekkürler 💜`;

async function shareWantedApp() {
  try {
    if (typeof navigator !== 'undefined' && navigator.share) {
      await navigator.share({
        title: 'Wanted.pi',
        text: WANTED_SHARE_TEXT,
        url: WANTED_APP_URL,
      });
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(WANTED_SHARE_TEXT);
      alert('Wanted.pi davet mesajı kopyalandı. Telegram veya WhatsApp grubuna yapıştırabilirsin.');
      return;
    }

    if (typeof window !== 'undefined') {
      window.prompt('Bu mesajı kopyalayıp paylaş:', WANTED_SHARE_TEXT);
    }
  } catch (error) {
    console.log('Share failed:', error);
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(WANTED_SHARE_TEXT);
      alert('Paylaşım açılmadı ama davet mesajı kopyalandı. Telegram veya WhatsApp grubuna yapıştırabilirsin.');
    } else if (typeof window !== 'undefined') {
      window.prompt('Bu mesajı kopyalayıp paylaş:', WANTED_SHARE_TEXT);
    }
  }
}

const t = {
  app: 'Wanted.pi',
  slogan: 'Arayan bulur, çalışan kazanır.',
  buyer: 'Hizmet Al',
  provider: 'Hizmet Ver',
  admin: 'Admin',
  roleSelect: 'Nasıl devam etmek istiyorsun?',
  buyerDesc: 'Hizmet, usta, uzman veya çalışan ara',
  providerDesc: 'Hizmet ver, teklif gönder, iş al',
  adminDesc: 'Kurucu paneli / Pi ile giriş',
  search: 'Hangi hizmete ihtiyacın var?',
  trends: 'Trend Olan Hizmetler',
  jobs: 'İşlerim',
  openJobs: 'Açık Talep Pazarı',
  offers: 'Teklifler',
  notifications: 'Bildirimler',
  profile: 'Profil',
  myServices: 'Hizmetlerim',
  createRequest: 'Talep Oluştur',
  createOffer: `Teklif Ver • ${OFFER_FEE_PI} Pi (~₺${OFFER_FEE_TL})`,
  incomingOffers: 'Gelen Teklifler',
  myOffers: 'Gönderdiğim Teklifler',
  selectOffer: 'Teklifi Seç',
  ignoreOffer: 'Yoksay',
  selectedOffer: 'Seçilen Teklif',
  requestDetail: 'Talep Detayı',
  completeProfile: 'Talep oluşturmadan önce profilini tamamla',
  completeProvider: 'Hizmet vermeden önce kayıt ol',
  name: 'Ad Soyad',
  phone: 'Telefon',
  location: 'Konum',
  budget: 'Bütçe',
  date: 'Tarih',
  description: 'Açıklama',
  company: 'Firma / Şahıs',
  experience: 'Deneyim',
  certificate: 'Sertifika / Belge',
  price: 'Teklif Fiyatı',
  message: 'Mesaj / Açıklama',
  save: 'Kaydet',
  cancel: 'Vazgeç',
  wrongPass: 'Şifre hatalı',
  dbSaved: 'Talep oluşturuldu ve veritabanına kaydedildi',
  offerSaved: 'Teklif gönderildi',
  selected: 'Teklif seçildi ve iş başlatıldı',
  activeJobs: 'Aktif İşler',
  completeJob: 'İşi Tamamla',
  jobStarted: 'İş başlatıldı',
  jobCompleted: 'İş tamamlandı',
  reviewJob: 'Yorum Yap',
  reviewSaved: 'Yorum ve puan kaydedildi',
  providerRating: 'Hizmet Veren Puanı',
  messages: 'Mesajlar',
  sendMessage: 'Mesaj Gönder',
  ignored: 'Teklif yoksayıldı',
  wallet: 'Cüzdan',
  balance: 'Demo Bakiye',
  adminPanel: 'Kurucu Paneli',
  buyerSettings: 'Ayarlar',
  myProfile: 'Profilim',
  passwords: 'Şifreler',
  paymentOptions: 'Ödeme seçenekleri',
  inviteFriend: 'Arkadaşına tavsiye et',
  rateApp: 'Uygulamayı değerlendir',
  supportCenter: 'Destek merkezi',
  dataPrivacy: 'Veri ve gizlilik',
  complaintSuggestion: 'Şikayet ve öneri',
  logout: 'Çıkış Yap',
  version: 'Wanted.pi Varan 27.6 — Clean Open + Pi Test Payment',
};

const IMG = {
  cleaning: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80',
  moving: 'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?auto=format&fit=crop&w=900&q=80',
  painting: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80',
  repair: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=900&q=80',
  health: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80',
  education: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80',
  legal: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=80',
  digital: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80',
  beauty: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80',
  event: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=80',
  construction: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=900&q=80',
  auto: 'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=900&q=80',
  textile: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=80',
  finance: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80',
  pet: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=80',
  logistics: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80',
};

const serviceSections: { title: string; services: Service[] }[] = [
  {
    title: 'Trend Hizmetler',
    services: [
      { id: 'ev-temizligi', title: 'Ev Temizliği', sector: 'Temizlik', icon: 'clean', image: IMG.cleaning, trend: true },
      { id: 'evden-eve-nakliyat', title: 'Evden Eve Nakliyat', sector: 'Nakliyat', icon: 'moving', image: IMG.moving, trend: true },
      { id: 'boya-badana', title: 'Boya Badana', sector: 'Tadilat', icon: 'paint', image: IMG.painting, trend: true },
      { id: 'klima-servisi', title: 'Klima Servisi', sector: 'Teknik Servis', icon: 'repair', image: IMG.repair, trend: true },
      { id: 'hasta-bakici', title: 'Hasta Bakıcı', sector: 'Sağlık', icon: 'health', image: IMG.health, trend: true },
      { id: 'tez-danismanligi', title: 'Tez Danışmanlığı', sector: 'Eğitim', icon: 'education', image: IMG.education, trend: true },
    ],
  },
  {
    title: 'Ev Hizmetleri',
    services: [
      { id: 'temizlikci', title: 'Temizlikçi', sector: 'Temizlik', icon: 'clean', image: IMG.cleaning },
      { id: 'koltuk-yikama', title: 'Koltuk Yıkama', sector: 'Temizlik', icon: 'clean', image: IMG.cleaning },
      { id: 'halı-yikama', title: 'Halı Yıkama', sector: 'Temizlik', icon: 'clean', image: IMG.cleaning },
      { id: 'cam-temizligi', title: 'Cam Temizliği', sector: 'Temizlik', icon: 'clean', image: IMG.cleaning },
      { id: 'bahcivan', title: 'Bahçıvan', sector: 'Bahçe', icon: 'garden', image: IMG.cleaning },
      { id: 'ev-yardimcisi', title: 'Ev Yardımcısı', sector: 'Ev Hizmeti', icon: 'home', image: IMG.cleaning },
      { id: 'cocuk-bakicisi', title: 'Çocuk Bakıcısı', sector: 'Bakım', icon: 'care', image: IMG.health },
      { id: 'yasli-bakimi', title: 'Yaşlı Bakımı', sector: 'Bakım', icon: 'care', image: IMG.health },
    ],
  },
  {
    title: 'Nakliyat ve Depolama',
    services: [
      { id: 'nakliye', title: 'Nakliye', sector: 'Nakliyat', icon: 'moving', image: IMG.moving },
      { id: 'parca-esya-tasima', title: 'Parça Eşya Taşıma', sector: 'Nakliyat', icon: 'moving', image: IMG.moving },
      { id: 'ofis-tasima', title: 'Ofis Taşıma', sector: 'Nakliyat', icon: 'moving', image: IMG.moving },
      { id: 'moto-kurye', title: 'Moto Kurye', sector: 'Kurye', icon: 'moving', image: IMG.logistics },
      { id: 'depolama', title: 'Eşya Depolama', sector: 'Depolama', icon: 'storage', image: IMG.logistics },
      { id: 'lojistik-danismani', title: 'Lojistik Danışmanı', sector: 'Nakliyat', icon: 'logistics', image: IMG.logistics },
    ],
  },
  {
    title: 'Tadilat, Dekorasyon ve İnşaat',
    services: [
      { id: 'duvar-dekorasyon', title: 'Duvar Dekorasyon', sector: 'Dekorasyon', icon: 'paint', image: IMG.painting },
      { id: 'insaat-ustasi', title: 'İnşaat Ustası', sector: 'İnşaat', icon: 'construction', image: IMG.construction },
      { id: 'fayans-seramik', title: 'Fayans Seramik', sector: 'Tadilat', icon: 'construction', image: IMG.construction },
      { id: 'alci-ustasi', title: 'Alçı Ustası', sector: 'Tadilat', icon: 'construction', image: IMG.construction },
      { id: 'sivaci', title: 'Sıvacı', sector: 'Tadilat', icon: 'construction', image: IMG.construction },
      { id: 'marangoz', title: 'Marangoz', sector: 'Tadilat', icon: 'repair', image: IMG.repair },
      { id: 'mobilya-montaj', title: 'Mobilya Montaj', sector: 'Montaj', icon: 'repair', image: IMG.repair },
      { id: 'cati-ustasi', title: 'Çatı Ustası', sector: 'İnşaat', icon: 'construction', image: IMG.construction },
    ],
  },
  {
    title: 'Teknik Servis ve Ustalar',
    services: [
      { id: 'elektrikci', title: 'Elektrikçi', sector: 'Teknik Servis', icon: 'repair', image: IMG.repair },
      { id: 'su-tesisatcisi', title: 'Su Tesisatçısı', sector: 'Teknik Servis', icon: 'repair', image: IMG.repair },
      { id: 'kombi-servisi', title: 'Kombi Servisi', sector: 'Teknik Servis', icon: 'repair', image: IMG.repair },
      { id: 'beyaz-esya-servisi', title: 'Beyaz Eşya Servisi', sector: 'Teknik Servis', icon: 'repair', image: IMG.repair },
      { id: 'celingir', title: 'Çilingir', sector: 'Teknik Servis', icon: 'repair', image: IMG.repair },
      { id: 'asansor-servisi', title: 'Asansör Servisi', sector: 'Teknik Servis', icon: 'repair', image: IMG.repair },
      { id: 'oto-tamircisi', title: 'Oto Tamircisi', sector: 'Otomotiv', icon: 'auto', image: IMG.auto },
      { id: 'lastikci', title: 'Lastikçi', sector: 'Otomotiv', icon: 'auto', image: IMG.auto },
    ],
  },
  {
    title: 'Sağlık ve Bakım',
    services: [
      { id: 'evde-hemsire', title: 'Evde Hemşire', sector: 'Sağlık', icon: 'health', image: IMG.health },
      { id: 'doktor', title: 'Doktor', sector: 'Sağlık', icon: 'health', image: IMG.health },
      { id: 'psikolog', title: 'Psikolog', sector: 'Sağlık', icon: 'health', image: IMG.health },
      { id: 'diyetisyen', title: 'Diyetisyen', sector: 'Sağlık', icon: 'health', image: IMG.health },
      { id: 'fizyoterapist', title: 'Fizyoterapist', sector: 'Sağlık', icon: 'health', image: IMG.health },
      { id: 'dis-hekimi', title: 'Diş Hekimi', sector: 'Sağlık', icon: 'health', image: IMG.health },
      { id: 'veteriner', title: 'Veteriner', sector: 'Sağlık', icon: 'pet', image: IMG.pet },
    ],
  },
  {
    title: 'Eğitim ve Akademik',
    services: [
      { id: 'ozel-ders', title: 'Özel Ders', sector: 'Eğitim', icon: 'education', image: IMG.education },
      { id: 'matematik-ozel-ders', title: 'Matematik Özel Ders', sector: 'Eğitim', icon: 'education', image: IMG.education },
      { id: 'ingilizce-ozel-ders', title: 'İngilizce Özel Ders', sector: 'Eğitim', icon: 'education', image: IMG.education },
      { id: 'tez-yazimi', title: 'Tez Yazımı', sector: 'Eğitim', icon: 'education', image: IMG.education },
      { id: 'akademik-danisman', title: 'Akademik Danışman', sector: 'Eğitim', icon: 'education', image: IMG.education },
      { id: 'yazilim-egitimi', title: 'Yazılım Eğitimi', sector: 'Eğitim', icon: 'digital', image: IMG.digital },
    ],
  },
  {
    title: 'Profesyonel ve Dijital',
    services: [
      { id: 'avukat', title: 'Avukat', sector: 'Hukuk', icon: 'legal', image: IMG.legal },
      { id: 'muhasebeci', title: 'Muhasebeci', sector: 'Finans', icon: 'finance', image: IMG.finance },
      { id: 'yazilimci', title: 'Yazılımcı', sector: 'Dijital', icon: 'digital', image: IMG.digital },
      { id: 'web-site-yapimi', title: 'Web Site Yapımı', sector: 'Dijital', icon: 'digital', image: IMG.digital },
      { id: 'grafik-tasarim', title: 'Grafik Tasarım', sector: 'Dijital', icon: 'digital', image: IMG.digital },
      { id: 'sosyal-medya', title: 'Sosyal Medya Yönetimi', sector: 'Dijital', icon: 'digital', image: IMG.digital },
      { id: 'cevirmen', title: 'Çevirmen', sector: 'Profesyonel', icon: 'education', image: IMG.education },
    ],
  },
  {
    title: 'Güzellik, Giyim ve Etkinlik',
    services: [
      { id: 'terzi', title: 'Terzi', sector: 'Giyim', icon: 'textile', image: IMG.textile },
      { id: 'kuafor', title: 'Kuaför', sector: 'Güzellik', icon: 'beauty', image: IMG.beauty },
      { id: 'berber', title: 'Berber', sector: 'Güzellik', icon: 'beauty', image: IMG.beauty },
      { id: 'makyaj-uzmani', title: 'Makyaj Uzmanı', sector: 'Güzellik', icon: 'beauty', image: IMG.beauty },
      { id: 'fotografci', title: 'Fotoğrafçı', sector: 'Medya', icon: 'event', image: IMG.event },
      { id: 'video-cekim', title: 'Video Çekimi', sector: 'Medya', icon: 'event', image: IMG.event },
      { id: 'dugun-planlama', title: 'Düğün Planlama', sector: 'Etkinlik', icon: 'event', image: IMG.event },
    ],
  },
];

const extraSearchServices: Service[] = [
  'Madenci','Kaynakçı','Makine Ustası','Demirci','Camcı','Panjur Tamiri','Kapı Tamiri','Isı Yalıtım','Güneş Paneli Kurulumu','Kalorifer Tesisatçısı','Doğalgaz Tesisatçısı','Mermer Ustası','Granit Ustası','Beton Kesme','Vinç Operatörü','Kepçe Operatörü','Forklift Operatörü','Kamyon Şoförü','Depo Elemanı','Paketleme Elemanı','Garson','Aşçı','Pastacı','Barista','Kasiyer','Market Elemanı','Tezgahtar','Satış Temsilcisi','Çağrı Merkezi Elemanı','Sekreter','Ofis Asistanı','İnsan Kaynakları Uzmanı','Finans Danışmanı','Sigortacı','Bankacı','Noter İşleri Danışmanı','Tercüman','Yeminli Tercüman','Editör','Redaktör','İçerik Yazarı','SEO Uzmanı','Reklam Uzmanı','E-Ticaret Uzmanı','Ürün Fotoğrafçısı','Drone Çekimi','Organizasyon','Düğün Fotoğrafçısı','Müzisyen','DJ','Animatör','Güvenlik Görevlisi','Özel Şoför','Vale','Emlakçı','Mimar','İç Mimar','Peyzaj Mimarı','Harita Mühendisi','İnşaat Mühendisi','Makine Mühendisi','Elektrik Mühendisi','Gıda Mühendisi','Diş Hekimi Asistanı','Laborant','Paramedik','Ambulans Şoförü','Evde Serum Hizmeti','Hasta Refakatçisi','Engelli Bakımı','Oyun Ablası','Bebek Bakıcısı','Köpek Gezdirme','Pet Kuaförü','Veteriner Teknikeri','Ayakkabı Tamiri','Kuru Temizleme','Ütü Hizmeti','Perde Yıkama','Stor Perde Temizliği','Ofis Temizliği','İnşaat Sonrası Temizlik','Haşere İlaçlama','Havuz Bakımı'
].map((title) => ({
  id: `search-${title.toLowerCase().replaceAll(' ', '-').replaceAll('ı','i').replaceAll('ğ','g').replaceAll('ü','u').replaceAll('ş','s').replaceAll('ö','o').replaceAll('ç','c')}`,
  title,
  sector: 'Diğer Hizmetler',
  icon: 'search',
  image: IMG.digital,
}));

const visibleServices = serviceSections.flatMap((s) => s.services);
const allServices = [...visibleServices, ...extraSearchServices];
const defaultProfile: Profile = {
  fullName: '',
  phone: '',
  location: '',
  piWallet: '',
  company: '',
  profession: '',
  certificates: '',
  experience: '',
  about: '',
  services: [],
};

function getReviewStats(reviews: ReviewItem[]) {
  const providerReviews = reviews;
  const count = providerReviews.length;
  const avg = count ? Number((providerReviews.reduce((sum, r) => sum + Number(r.stars || 0), 0) / count).toFixed(1)) : 0;
  return { count, avg, reviews: providerReviews };
}

export default function AppPage() {
  const [hydrated, setHydrated] = useState(false);
  const [role, setRole] = useState<Role>(null);
  const [page, setPage] = useState<Page>('neoHome');
  const [query, setQuery] = useState('');
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [jobs, setJobs] = useState<JobItem[]>([]);

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [escrows, setEscrows] = useState<EscrowItem[]>([]);
  const [reviewTarget, setReviewTarget] = useState<JobItem | null>(null);

  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [offerTarget, setOfferTarget] = useState<RequestItem | null>(null);
  const [offerDetail, setOfferDetail] = useState<OfferItem | null>(null);
  const {prefs:{lang:bookLang}}=usePreferences()
  const [landingMenuOpen, setLandingMenuOpen] = useState(false);
  const en=bookLang==='en'
  const [panel,setPanel]=useState<Panel|null>(null)
  function openPanel(kind:Panel){setLandingMenuOpen(false);setPanel(kind)}
  function viewPayment(){
    setPanel(null)
    setLandingMenuOpen(false)
    requestAnimationFrame(()=>{
      const heading=document.getElementById('test-payment')
      heading?.focus({preventScroll:true})
      heading?.scrollIntoView({block:'center'})
    })
  }
  const landingToggle=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    if(!landingMenuOpen)return
    function escape(e:KeyboardEvent){
      if(e.key==='Escape'){setLandingMenuOpen(false);landingToggle.current?.focus()}
    }
    const overflow=document.body.style.overflow
    document.body.style.overflow='hidden'
    document.addEventListener('keydown',escape)
    return ()=>{document.body.style.overflow=overflow;document.removeEventListener('keydown',escape)}
  },[landingMenuOpen])
  const [toast, setToast] = useState('');
  const [piPaymentStatus, setPiPaymentStatus] = useState('');

  const buyerReady = Boolean(profile.fullName?.trim() && profile.location?.trim());
  const providerReady = Boolean(profile.fullName?.trim() && profile.company?.trim() && profile.profession?.trim());
  const [providerVerified,setProviderVerified]=useState(false)
  const providerRating = useMemo(() => getReviewStats(reviews), [reviews]);

  useEffect(()=>{setHydrated(true)},[])

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allServices;
    return allServices.filter((s) => `${s.title} ${s.sector}`.toLowerCase().includes(q));
  }, [query]);

  const trendServices = allServices.filter((s) => s.trend).slice(0, 8);

  const providerVisibleRequests = useMemo(() => {
    if (!profile.services.length) return requests;
    return requests.filter((r) => profile.services.some((s) => s.includes(r.job) || s.includes(r.sector)));
  }, [requests, profile.services]);

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(''), 2200);
  }

  function wait(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function loadPiSdkOnce() {
    return new Promise<void>((resolve, reject) => {
      if (typeof window === 'undefined') return reject(new Error('Tarayıcı ortamı hazır değil'));
      if (window.Pi) return resolve();

      const existing = document.getElementById('pi-sdk-script') as HTMLScriptElement | null;
      if (existing) {
        if (window.Pi) return resolve();
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('Pi SDK yüklenemedi')), { once: true });
        return;
      }

      const script = document.createElement('script');
      script.id = 'pi-sdk-script';
      script.src = 'https://sdk.minepi.com/pi-sdk.js';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => { script.remove(); reject(new Error('Pi SDK yüklenemedi')) };
      document.body.appendChild(script);
    });
  }

  async function ensurePiSdkReady(forceInit = false) {
    setPiPaymentStatus('Pi SDK yükleniyor...');
    await loadPiSdkOnce();

    for (let i = 0; i < 40; i += 1) {
      if (window.Pi?.init) break;
      await wait(200);
    }

    if (!window.Pi?.init) {
      throw new Error('Pi SDK bulunamadı. Lütfen Pi Browser içinde tekrar dene.');
    }

    const alreadyInitialized = Boolean((window as any).__wantedPiInitialized);
    if (!alreadyInitialized || forceInit) {
      setPiPaymentStatus('Pi SDK başlatılıyor...');
      // Sandbox iframe'i ve yerel geliştirme, Pi Browser'daki Testnet sitesinden ayrıdır.
      const sandbox = window.self !== window.top ||
        window.location.origin !== 'https://wanted-pi-chi.vercel.app'
      await Promise.resolve(window.Pi.init({ version: '2.0', sandbox }));
      (window as any).__wantedPiInitialized = true;
      await wait(1200);
    }

    if (!window.Pi?.authenticate || !window.Pi?.createPayment) {
      throw new Error('Pi SDK hazır değil. Sayfayı yenileyip Pi Browser içinde tekrar dene.');
    }
  }

  const paymentBusy = useRef(false)
  const [busy, setBusy] = useState(false)

  async function startPiTestPayment() {
    if (paymentBusy.current) return
    paymentBusy.current = true
    setBusy(true)
    const finish = (message: string) => {
      paymentBusy.current = false
      setBusy(false)
      setPiPaymentStatus(message)
    }
    const failed = () => finish('İşlem doğrulanamadı. Tekrar denemeden önce cüzdan geçmişini kontrol et.')
    try {
      await ensurePiSdkReady()
      const sdk = window.Pi!
      let token = ''
      async function post(action: string, paymentId?: string, txid?: string) {
        const res = await fetch('/api/pi/' + action, {
          method: 'POST', redirect: 'error', signal: AbortSignal.timeout(45000),
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
          body: JSON.stringify({ paymentId, txid })
        })
        const result = await res.json()
        if (!res.ok || !result.ok) throw new Error('Pi')
        return result.state
      }

      let pending = ''
      let recovering = false
      async function recover() {
        if (recovering) return
        recovering = true
        setPiPaymentStatus('Önceki Testnet işlemi kontrol ediliyor…')
        try {
          if (await post('recover', pending) !== 'completed') throw new Error('Pi')
          finish('Önceki ödeme doğrulandı. Yeni ödeme başlatılmadı.')
        } catch { failed() }
      }

      setPiPaymentStatus('Pi oturumu doğrulanıyor…')
      const session = await sdk.authenticate(['payments'], payment => {
        pending = payment.identifier
        if (token) void recover()
      })
      token = session.accessToken
      if (!token) return failed()
      if (pending) return recover()
      setPiPaymentStatus('Testnet sunucusu kontrol ediliyor…')
      if (await post('prepare') !== 'ready') return failed()
      if (pending) return recover()
      if (!window.confirm('Testnet cüzdanından 0,001 test Pi ödemesi başlatılsın mı?'))
        return finish('Ödeme başlatılmadı.')
      setPiPaymentStatus('Cüzdan onayı bekleniyor…')
      sdk.createPayment({
        amount: 0.001, memo: 'Wanted.pi Testnet',
        metadata: { app: 'wanted.pi', type: 'testnet-checklist-test' }
      }, {
        async onReadyForServerApproval(id) {
          try {
            const state = await post('approve', id)
            if (state === 'completed') finish('Ödeme zaten tamamlanmış.')
          } catch { failed() }
        },
        async onReadyForServerCompletion(id, hash) {
          setPiPaymentStatus('İşlem doğrulanıyor…')
          try {
            if (await post('complete', id, hash) !== 'completed') return failed()
            finish('Testnet ödemesi doğrulandı.')
          } catch { failed() }
        },
        onCancel() { finish('Ödeme iptal edildi.') },
        onError() { if (!recovering) failed() }
      })
    } catch { failed() }
  }

  function updateProfile(key: keyof Profile, value: any) {
    setProfile((prev) => ({ ...prev, [key]: value }));
  }

  const serviceToken=useRef('')
  const pendingService=useRef(false)
  const [entry,setEntry]=useState<'buyer'|'provider'|null>(null)
  const [phase,setPhase]=useState<'idle'|'login'|'server'|'failed'|'offline'>('idle')
  const [searchEntry,setSearchEntry]=useState('')
  function openEntry(mode:'buyer'|'provider'){
    setLandingMenuOpen(false)
    setEntry(mode)
    setSearchEntry('')
    setPhase('idle')
    window.scrollTo(0,0)
  }
  useEffect(()=>{
    const mode=new URLSearchParams(location.search).get('service')
    if(mode==='buyer'||mode==='provider')openEntry(mode)
  },[])
  const generation=useRef(0)
  const inbox=useInbox(role==='provider'||role==='buyer',en,
    args=>providerRequest(JSON.stringify({op:'chat',mode:role,args})))
  function leaveService(){
    generation.current++
    pendingService.current=false
    setPiPaymentStatus('')
    serviceToken.current=''
    setProfile(defaultProfile);setProviderVerified(false);setRequests([]);setOffers([])
    setJobs([]);setReviews([]);setDocuments([]);setEscrows([])
    setOfferTarget(null);setOfferDetail(null);setSelectedService(null)
    setReviewTarget(null);setQuery('');setRole(null);setPage('neoHome')
  }
  async function providerRequest(body:FormData|string){
    const started=generation.current
    const token=serviceToken.current
    if(!token)throw Error('session')
    const headers=new Headers({Authorization:'Bearer '+token})
    if(typeof body==='string')headers.set('Content-Type','application/json')
    const res=await fetch('/api/provider',{method:'POST',redirect:'error',headers,body,cache:'no-store',signal:AbortSignal.timeout(35000)})
    if(started!==generation.current||!Object.is(token,serviceToken.current))throw Error('session')
    if(res.status===401){if(role)leaveService();throw Error('session')}
    if(!res.ok)throw Error('provider')
    const result=await res.json()
    if(started!==generation.current||!Object.is(token,serviceToken.current))throw Error('session')
    if(typeof result.verified==='boolean')setProviderVerified(result.verified)
    return result
  }
  async function syncService(op:string,args:object={},mode=role,initial=false){
    if(pendingService.current&&op!=='state'){showToast('İşlem sürüyor, lütfen tekrar deneyin.');return false}
    if(pendingService.current||!(mode==='buyer'||mode==='provider'))return false
    pendingService.current=true
    const epoch=generation.current
    try{
      if(initial){
        setPhase('login')
        let timer:number|undefined
        const authenticate=async()=>{
          await ensurePiSdkReady()
          if(epoch!==generation.current)throw Error('session')
          return window.Pi!.authenticate(['username'],()=>{})
        }
        const session=await Promise.race([authenticate(),new Promise<never>((_,reject)=>{
          timer=window.setTimeout(()=>reject(Error('timeout')),20000)
        })]).finally(()=>window.clearTimeout(timer))
        if(!session.accessToken||generation.current!==epoch)throw Error('session')
        setPhase('server')
        serviceToken.current=session.accessToken
      }
      const {state}=await providerRequest(JSON.stringify({op,mode,args}))
      if(!state||generation.current!==epoch)throw Error('session')
      if(initial||op==='profile')setProfile({...defaultProfile,...state.profile?.[0]})
      if(state.documents)setDocuments(state.documents.map((d:DocumentItem,i:number)=>({...d,id:i+1,fileName:d.documentType})))
      setRequests(state.request||[]);setOffers(state.offer||[]);setJobs(state.job||[])
      setReviews(state.review||[])
      // Demo escrow state never authorizes a payment or leaves this session.
      setEscrows(old=>(state.job||[]).map((job:JobItem)=>old.find(e=>e.jobId===job.id)||{
        id:job.id,jobId:job.id,requestId:job.requestId,offerId:job.offerId,buyerKey:'buyer',providerKey:'provider',
        amount:job.price,currency:'Pi',paymentMethod:'Demo Escrow',status:'pending_funding',createdAt:job.startedAt
      }))
      if(initial){setEntry(null);setRole(mode);setPage(mode==='buyer'?'neoHome':'providerHome')}
      return true
    }catch(error){
      if(epoch!==generation.current)return false
      if(initial){
        setPhase(serviceToken.current && (error as Error)?.message!=='session'?'offline':'failed')
        serviceToken.current=''
        generation.current++
        pendingService.current=false
        setPiPaymentStatus('')
        return false
      }
      showToast(initial||!serviceToken.current?'Pi Browser ile yeniden giriş yapın.':'İşlem doğrulanamadı. Bağlantıyı kontrol edip tekrar deneyin.')
      return false
    }finally{if(epoch===generation.current){pendingService.current=false;if(initial)setPiPaymentStatus('')}}
  }
  useEffect(()=>{
    if(!serviceToken.current||!['jobs','offers'].includes(page)||!role||role==='admin')return
    const refresh=()=>{if(document.visibilityState==='visible')void syncService('state',{},role)}
    refresh()
    const timer=setInterval(refresh,30000)
    window.addEventListener('focus',refresh)
    return ()=>{clearInterval(timer);window.removeEventListener('focus',refresh)}
  },[role,page])
  async function createRequest(form:any){
    if(!selectedService||!buyerReady)return
    const item={serviceId:selectedService.id,title:selectedService.title+' talebi',sector:selectedService.sector,
      job:selectedService.title,location:profile.location,budget:form.budget,date:form.date,description:form.description}
    if(await syncService('request',item)){setSelectedService(null);setPage('jobs');showToast('Talep kaydedildi')}
  }
  async function createOffer(form:any){
    if(!offerTarget)return
    if(!providerReady){showToast(t.completeProvider);setOfferTarget(null);setPage('providerHome');return}
    if(await syncService('offer',{id:offerTarget.id,price:form.price,message:form.message})){
      setOfferTarget(null);setPage('offers');showToast('Teklif gönderildi')
    }
  }
  async function selectOffer(id:number){
    if(await syncService('select',{id})){setOfferDetail(null);setPage('jobs');showToast('Teklif seçildi')}
  }
  async function completeJob(id:number){
    const job=jobs.find(j=>j.id===id)
    if(await syncService('complete',{id})){
      showToast(t.jobCompleted)
      if(job&&role==='buyer')setReviewTarget({...job,status:'completed'})
    }
  }
  async function submitReview(stars:number,comment:string){
    if(reviewTarget&&await syncService('review',{id:reviewTarget.id,stars,comment})){
      setReviewTarget(null);showToast('Değerlendirme kaydedildi')
    }
  }
  async function ignoreOffer(id:number){
    if(await syncService('ignore',{id})){setOfferDetail(null);showToast(t.ignored)}
  }
  async function saveProfile(){
    if(!profile.fullName.trim()){showToast(t.completeProfile);return}
    if(await syncService('profile',profile))showToast('Profil kaydedildi')
  }

  async function submitDocument(file: File, documentType: string, serviceTitle?: string) {
    if (!providerReady) {
      showToast('Belge yüklemeden önce hizmet veren profilini tamamla');
      setPage('providerHome');
      return;
    }

    try {
      showToast('Belge yükleniyor...');
      const form=new FormData()
      form.set('file',file)
      form.set('full_name',profile.fullName)
      form.set('company',profile.company||'')
      form.set('profession',serviceTitle||profile.profession||'')
      form.set('document_type',documentType)
      const {fileUrl,userKey}=await providerRequest(form)
      const uploaded={fileName:file.name,fileUrl}
      const newDocument: DocumentItem = {
        id: Date.now(),
        userKey,
        role: 'provider',
        fullName: profile.fullName,
        phone: '',
        company: profile.company,
        profession: serviceTitle || profile.profession,
        documentType,
        fileName: uploaded.fileName,
        fileUrl: uploaded.fileUrl,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      setDocuments((prev) => [newDocument, ...prev]);
      updateProfile('certificates', uploaded.fileName);

      showToast('Belge yüklendi, admin onayı bekliyor');return true
    } catch (error) {
      console.log('Document upload error:', error);
      showToast('Belge yüklenemedi. Pi girişini, dosya türünü ve boyutunu kontrol et.');
    }
  }

  const [adminBusy, setAdminBusy] = useState(false)
  const [adminDocs, setAdminDocs] = useState<DocumentItem[]>([])
  const adminRequest = (method:string, extra:RequestInit={}) => fetch('/api/admin',{
    method, redirect:'error', cache:'no-store', credentials:'same-origin',
    signal:AbortSignal.timeout(12000), ...extra,
    headers:{'X-Wanted-Admin':'1', ...extra.headers}
  })

  async function logoutAdmin() {
    setRole(null)
    setPage('neoHome')
    setAdminDocs([])
    try {
      if (!(await adminRequest('DELETE')).ok) throw Error()
    } catch { showToast('Panel kapandı. Sunucu oturumu en geç 10 dakika içinde sona erer.') }
  }

  async function loginAdmin() {
    if (adminBusy) return
    setAdminBusy(true)
    try {
      if (window.location.origin!=='https://wanted-pi-chi.vercel.app') {
        showToast('Yönetici girişi yalnızca Testnet uygulamasında kullanılabilir.')
        return
      }
      await ensurePiSdkReady()
      const session = await window.Pi!.authenticate(['username'],()=>{})
      const result = await adminRequest('POST',{headers:{Authorization:'Bearer '+session.accessToken}})
      if (!result.ok) throw Error()
      const check = await adminRequest('PUT')
      if (!check.ok) throw Error()
      const data=await check.json()
      setAdminDocs(data.documents || [])
      setLandingMenuOpen(false)
      setRole('admin')
      setPage('adminHome')
      if (!data.connected) showToast('Belge veritabanı bağlı değil. İnceleme kapalı.')
    } catch { showToast('Yönetici erişimi doğrulanamadı.') }
    finally { setAdminBusy(false) }
  }

  useEffect(()=>{
    if (role!=='admin') return
    let cancelled=false
    const check=async()=>{
      try {
        if (!(await adminRequest('PUT')).ok) throw Error()
      } catch {
        if (!cancelled) void logoutAdmin()
      }
    }
    const timer=window.setInterval(check,60000)
    const expiry=window.setTimeout(()=>void logoutAdmin(),600000)
    window.addEventListener('focus',check)
    return ()=>{
      cancelled=true
      window.clearInterval(timer)
      window.clearTimeout(expiry)
      window.removeEventListener('focus',check)
    }
  },[role])

  async function setDocumentStatus(id: number, status: 'approved' | 'rejected') {
    const doc=adminDocs.find(d=>d.id===id)
    if (!doc || doc.status!=='pending') return
    try {
      const result=await adminRequest('PATCH',{
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({file:doc.fileUrl,decision:status})
      })
      if (result.status===401 || result.status===403) return logoutAdmin()
      if (!result.ok) throw Error()
      setAdminDocs(items=>items.map(d=>d.id===id?{...d,status}:d))
      setDocuments(items=>items.map(d=>d.fileUrl===doc.fileUrl?{...d,status}:d))
      showToast(status==='approved'?'Belge onaylandı':'Belge reddedildi')
    } catch {showToast('Belge durumu doğrulanamadı. Tekrar giriş yapın.')}
  }

  function updateEscrowStatus(jobId: number, status: EscrowStatus, note?: string) {
    const now = new Date().toISOString();
    setEscrows((prev) => prev.map((e) => {
      if (e.jobId !== jobId) return e;
      return {
        ...e,
        status,
        fundedAt: status === 'funded' ? now : e.fundedAt,
        releasedAt: status === 'released' ? now : e.releasedAt,
        disputedAt: status === 'disputed' ? now : e.disputedAt,
      };
    }));

    showToast(status === 'funded' ? 'Demo ödeme güvenli havuza alındı' : status === 'released' ? 'Ödeme serbest bırakıldı' : status === 'disputed' ? 'Sorun bildirildi' : 'Escrow güncellendi');
  }

  if (!hydrated) return <div className="min-h-screen bg-white flex items-center justify-center font-black">Wanted.pi yükleniyor...</div>;

  if(!role && entry){
    const waiting=phase==='login'||phase==='server'
    const items=allServices.filter(s=>(s.title+' '+s.sector).toLocaleLowerCase('tr').includes(searchEntry.trim().toLocaleLowerCase('tr')))
    return <main className="min-h-screen bg-emerald-50 text-slate-900 p-4">
      <section className="mx-auto max-w-lg rounded-3xl bg-white p-5 shadow-sm space-y-4">
        <button className="py-2 text-emerald-800 font-bold" onClick={()=>{leaveService();setEntry(null);const url=new URL(location.href);url.searchParams.delete('service');history.replaceState(history.state,'',url)}}>← {en?'Home':'Ana sayfa'}</button>
        <h1 className="text-2xl font-black">{entry==='buyer'?(en?'Request a service':'Hizmet Al'):(en?'Offer a service':'Hizmet Ver')}</h1>
        <p>{entry==='buyer'?(en?'Explore services. Sign in to post a request and compare offers.':'Hizmetleri incele. Talep oluşturmak ve teklifleri karşılaştırmak için giriş yap.'):(en?'Explore professions. Sign in to edit your profile and send offers.':'Meslekleri incele. Profilini düzenlemek ve teklif vermek için giriş yap.')}</p>
        <button disabled={waiting} className="w-full rounded-2xl bg-emerald-700 text-white font-bold p-4 disabled:opacity-75" onClick={()=>void syncService('state',{},entry,true)}>
          {phase==='login'?(en?'Waiting for Pi approval…':'Pi onayı bekleniyor…'):phase==='server'?(en?'Checking session…':'Oturum doğrulanıyor…'):(en?'Sign in with Pi':'Pi ile giriş yap')}
        </button>
        <div role="status" className="text-sm text-red-800">{phase==='failed'?(en?'Sign-in incomplete. Open in Pi Browser and try again.':'Giriş tamamlanamadı. Pi Browser içinde tekrar dene.'):phase==='offline'?(en?'Service unavailable. Please try again.':'Hizmet sunucusuna ulaşılamadı. Tekrar dene.'):null}</div>
        <input type="search" className="w-full border rounded-xl p-3" placeholder={en?'Search the Turkish catalog':'Hizmet veya meslek ara'} aria-label={en?'Search':'Ara'} value={searchEntry} onChange={e=>setSearchEntry(e.target.value)}/>
        {!items.length && <p>{en?'No results':'Sonuç bulunamadı'}</p>}
        <ul className="divide-y">{items.map((s,i)=><li key={s.id+'-'+i} className="py-3"><strong>{s.title}</strong><div className="text-sm text-slate-600">{s.sector}</div></li>)}</ul>
      </section>
    </main>
  }
  if (!role) {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,#EAF8F0_0,#F8FAFC_42%,#EEF2F6_100%)] text-[#141414] px-4 py-4 overflow-hidden">
        <PiDomainValidationHidden />
        <div className="max-w-md mx-auto min-h-[calc(100vh-32px)] flex flex-col relative">
          <header className="relative z-50 mb-2 flex h-12 items-center justify-between gap-1.5" onBlur={e=>{
            if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget as Node))setLandingMenuOpen(false)
          }}>
            {landingMenuOpen&&<div className="fixed inset-0 bg-[#0F172A]/25" onClick={()=>setLandingMenuOpen(false)} />}
            <div className="relative whitespace-nowrap rounded-full border border-white bg-white/90 px-[clamp(5px,2.5vw,16px)] py-2 text-[clamp(9px,3vw,12px)] font-black text-[#12864F] shadow-sm">Pi + Web3 hizmet pazarı</div>
            <LanguagePicker onOpen={()=>setLandingMenuOpen(false)}/>
            <button type="button" ref={landingToggle} aria-label={landingMenuOpen?'Menüyü kapat':'Menü'} aria-expanded={landingMenuOpen} aria-controls="landing-menu"
              onClick={()=>setLandingMenuOpen(v=>!v)}
              className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-white bg-white text-[#12864F] shadow-sm active:scale-95">
              {landingMenuOpen?<X size={22}/>:<Menu size={23}/>}
            </button>
            {landingMenuOpen&&<nav id="landing-menu" aria-label="Wanted.pi Menü"
              className="absolute inset-x-0 top-full mt-2 overflow-y-auto overscroll-contain rounded-3xl border border-[#d9e8e0] bg-white p-2 shadow-2xl">
                  <LandingMenuAction title={en?'Request a service':'Hizmet Al'} desc={en?'Find a professional':'Talep oluştur, usta bul'} emoji="🔎" onClick={()=>{setLandingMenuOpen(false);openEntry('buyer')}} />
                  <LandingMenuAction title={en?'Offer a service':'Hizmet Ver'} desc={en?'Quote on requests':'Teklif ver, iş bul'} emoji="💼" onClick={()=>{setLandingMenuOpen(false);openEntry('provider')}} />
                  <LandingMenuAction title={en?'White paper':'Beyaz Kâğıt'} desc={en?'Listings, services and trades':'İlanlar, hizmetler ve takas'} emoji="📖" onClick={()=>{setLandingMenuOpen(false);window.location.assign(en?'/whitepaper?lang=en':'/whitepaper')}} />
                  <LandingMenuAction title={en?'Admin sign-in':'Yönetici girişi'} desc={adminBusy?'…':en?'Sign in with Pi':'Pi hesabı ile giriş'} emoji="🔒" onClick={()=>{setLandingMenuOpen(false);void loginAdmin()}} />
                  <LandingMenuAction title={en?'Passwords':'Şifreler'} desc={en?'Pi sign-in and security':'Pi ile giriş ve hesap güvenliği'} emoji="🔐" onClick={()=>openPanel('security')} />
                  <LandingMenuAction title={en?'Payments':'Ödemeler'} desc={en?'Latest status and Testnet limits':'Son durum ve Testnet sınırları'} emoji="💳" onClick={()=>openPanel('pay')} />
                  <LandingMenuAction title={en?'Invite a friend':'Arkadaşına tavsiye et'} desc={en?'Prepare an invitation':'Davet mesajı hazırla'} emoji="🔗" onClick={()=>openPanel('invite')} />
                  <LandingMenuAction title={en?'Rate the app':'Uygulamayı değerlendir'} desc={en?'Share private feedback':'Ekibe geri bildirim ver'} emoji="⭐" onClick={()=>openPanel('rate')} />
                  <div className="h-px bg-[#d9e8e0] my-1" />
                  <LandingMenuAction title={en?'Contact Wanted':'Wanted ulaş'} desc={en?'Get support or report an issue':'Destek iste veya sorun bildir'} emoji="✉️" onClick={()=>openPanel('contact')} />
                  <LandingMenuAction title={en?'Ask Wanted':'Wanted sor'} desc={en?'Help, swap draft and updates':'Yardım, takas taslağı ve yenilikler'} emoji="❓" onClick={()=>openPanel('ask')} />
                  <LandingMenuAction title={en?'Advertise':'Reklam ver'} desc={en?'Prepare an inquiry':'Reklam talebi hazırla'} emoji="📣" onClick={()=>openPanel('ads')} />
                  <LandingMenuAction title={en?'Share Wanted.pi':'Wanted.pi paylaş'} desc={en?'Share the app link':'Uygulama bağlantısını paylaş'} emoji="↗" onClick={()=>openPanel('share')} />
                  <LandingMenuAction title={en?'Pi test payment':'Pi Test Ödeme'} desc={en?'View the 0.001 Test-Pi card':'0,001 Test-Pi kartını görüntüle'} emoji="π" onClick={viewPayment} />
            </nav>}
            <style>{`
              #landing-menu{max-height:calc(100vh - 88px);max-height:calc(100dvh - 88px - env(safe-area-inset-bottom));scrollbar-width:thin}
              @media(prefers-reduced-motion:no-preference){#landing-menu{animation:wantedMenuDrop .22s ease-out}}
              @keyframes wantedMenuDrop{from{opacity:0;transform:translateY(-8px);clip-path:inset(0 0 90% round 24px)}to{opacity:1;transform:none;clip-path:inset(0 round 24px)}}
            `}</style>
          </header>

          {panel&&<MenuPanel kind={panel} lang={bookLang} status={piPaymentStatus} close={()=>{setPanel(null);landingToggle.current?.focus()}} payment={viewPayment}/>}
          <LandingRoleButton
            title="Hizmet Al"
            desc="Usta, uzman veya çalışan bul. Talep oluştur, teklifleri karşılaştır."
            icon={<Search size={28} />}
            tone="buyer"
            onClick={() => { openEntry('buyer'); }}
          />

          <LandingWantedCenter />

          <LandingRoleButton
            title="Hizmet Ver"
            desc="Profilini oluştur, işlere teklif ver, Pi destekli pazarda görünür ol."
            icon={<Building2 size={28} />}
            tone="provider"
            onClick={() => { openEntry('provider'); }}
          />

          <Listings />

          <div className="grid grid-cols-3 gap-2 mt-3">
            <LandingMiniTrust label="Pi uyumlu" />
            <LandingMiniTrust label="KYC hedefli" />
            <LandingMiniTrust label="Güvenli pazar" />
          </div>

          <div className="mt-4">
            <PiTestPaymentCard busy={busy} onClick={startPiTestPayment} status={piPaymentStatus} />
          </div>



          {toast && <Toast message={toast} />}
        </div>
      </div>
    );
  }

  if (role === 'provider') {
    return (
      <Shell t={t} role={role} setRole={leaveService} setPage={setPage}>
        {page === 'providerHome' && <ProviderHome en={en} t={t} profile={profile} providerReady={providerReady} providerVerified={providerVerified} providerRating={providerRating} documents={documents} reviews={reviews} updateProfile={updateProfile} saveProfile={saveProfile} submitDocument={submitDocument} />}
        {page === 'jobs' && <JobList en={en} requests={providerVisibleRequests} onOffer={r=>{if(!providerReady){showToast(t.completeProvider);setPage('providerHome');return}setOfferTarget(r)}} />}
        {page === 'offers' && <ChatContext.Provider value={inbox}>{inbox.error&&<p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{en?"Message count unavailable.":"Okunmamış mesaj sayısı alınamadı."}</p>}<ProviderOffers t={t} offers={offers} jobs={jobs} completeJob={completeJob} /></ChatContext.Provider>}
        {page === 'notifications' && <Notifications />}
        {page === 'profile' && <ProfilePage en={en} t={t} role={role} profile={profile} updateProfile={updateProfile} saveProfile={saveProfile} />}
        {page === 'providerSettings' && <ProviderSettingsPage t={t} profile={profile} setPage={setPage} setRole={leaveService} />}
        {page === 'serviceAdd' && <ServiceAddPage saveServices={(services:string[])=>syncService('profile',{...profile,services})} t={t} profile={profile} documents={documents} updateProfile={updateProfile} showToast={showToast} submitDocument={submitDocument} />}
      {page === 'settings' && <BuyerSettingsPage t={t} profile={profile} setPage={setPage} setRole={leaveService} />}
        <BottomNav unread={inbox.total} role={role} page={page} setPage={setPage} t={t} />

        {offerTarget && (
          <BottomSheet onClose={() => setOfferTarget(null)}>
            <Quote key={offerTarget.id} en={en} request={offerTarget} onSave={createOffer} />
          </BottomSheet>
        )}

        {toast && <Toast message={toast} />}
      </Shell>
    );
  }

  if (role === 'admin') {
    return (
      <Shell t={t} role={role} setRole={logoutAdmin} setPage={setPage}>
        <AdminHome t={t} requests={requests} offers={offers} documents={adminDocs} reviews={reviews} setDocumentStatus={setDocumentStatus} profile={profile} setRole={logoutAdmin} />
        {toast && <Toast message={toast} />}
      </Shell>
    );
  }

  return (
    <Shell t={t} role={role} setRole={leaveService} setPage={setPage}>
      {page === 'neoHome' && (
        <BuyerNeoHome
          t={t}
          query={query}
          setQuery={setQuery}
          trendServices={trendServices}
          sections={serviceSections}
          filteredServices={filteredServices}
          onSelectService={setSelectedService}
        />
      )}

      {page === 'jobs' && <BuyerJobs t={t} requests={requests.filter((r) => r.owner === 'me')} offers={offers} onOfferClick={setOfferDetail} />}
      {page === 'offers' && <ChatContext.Provider value={inbox}>{inbox.error&&<p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{en?"Message count unavailable.":"Okunmamış mesaj sayısı alınamadı."}</p>}<BuyerIncomingOffers t={t} offers={offers} jobs={jobs} reviews={reviews} completeJob={completeJob} onReview={setReviewTarget} selectOffer={selectOffer} ignoreOffer={ignoreOffer} /></ChatContext.Provider>}
      {page === 'notifications' && <Notifications />}
      {page === 'profile' && <ProfilePage en={en} t={t} role={role} profile={profile} updateProfile={updateProfile} saveProfile={saveProfile} />}
      {page === 'settings' && <BuyerSettingsPage t={t} profile={profile} setPage={setPage} setRole={leaveService} />}

      {selectedService && (
        <BottomSheet onClose={() => setSelectedService(null)}>
          {buyerReady ? <RequestWizard key={selectedService.id} en={en} t={t} service={selectedService} onSave={createRequest} /> : <RequiredProfile t={t} onGoProfile={() => { setSelectedService(null); setPage('profile'); }} />}
        </BottomSheet>
      )}

      {offerDetail && (
        <BottomSheet onClose={() => setOfferDetail(null)}>
          <ChatContext.Provider value={inbox}>{inbox.error&&<p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{en?"Message count unavailable.":"Okunmamış mesaj sayısı alınamadı."}</p>}<OfferDetail t={t} offer={offerDetail} selectOffer={selectOffer} ignoreOffer={ignoreOffer} /></ChatContext.Provider>
        </BottomSheet>
      )}

      {reviewTarget && (
        <BottomSheet onClose={() => setReviewTarget(null)}>
          <ReviewForm t={t} job={reviewTarget} onSave={submitReview} />
        </BottomSheet>
      )}

      <BottomNav unread={inbox.total} role={role} page={page} setPage={setPage} t={t} />
      {toast && <Toast message={toast} />}
    </Shell>
  );
}



function LandingWantedCenter() {
  return (
    <div className="flex-1 min-h-[270px] rounded-[36px] bg-gradient-to-br from-white via-[#F8FBFF] to-[#EEF7FF] border border-white shadow-[0_24px_70px_rgba(15,23,42,0.10)] my-3 p-5 flex flex-col items-center justify-center text-center relative overflow-hidden">
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-[#2563EB]/12 blur-3xl" />
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white/70 to-transparent" />

      <div className="relative w-36 h-36 rounded-full bg-gradient-to-br from-[#075985] via-[#1D4ED8] to-[#38BDF8] shadow-[0_0_70px_rgba(37,99,235,0.42)] flex items-center justify-center border-[6px] border-[#F4D06F]/80">
        <div className="absolute inset-[-10px] rounded-full border-2 border-[#60A5FA]/40 animate-[orbitSpin_7s_linear_infinite]" />
        <div
          className="absolute inset-[-18px] rounded-full border-[4px] animate-[orbitReverse_5.2s_linear_infinite]"
          style={{ borderColor: '#EF4444 transparent #F59E0B #EF4444' }}
        />
        <div className="absolute inset-[-34px] rounded-full animate-[orbitSpin_9s_linear_infinite]">
          {Array.from({ length: 18 }).map((_, i) => (
            <span
              key={i}
              className="absolute left-1/2 top-1/2 h-[3px] w-8 origin-left rounded-full bg-[#60A5FA]/70 shadow-[0_0_14px_rgba(96,165,250,0.95)]"
              style={{ transform: `rotate(${i * 20}deg) translateX(74px)` }}
            />
          ))}
        </div>
        <div className="absolute w-5 h-5 rounded-full bg-white shadow-[0_0_18px_rgba(96,165,250,0.95)] -left-2 top-1/2" />
        <div className="absolute w-4 h-4 rounded-full bg-white shadow-[0_0_18px_rgba(96,165,250,0.95)] -right-1 top-[56%]" />
        <span className="relative text-[82px] leading-none font-black text-white drop-shadow-[0_7px_10px_rgba(0,0,0,0.35)]">W</span>
      </div>

      <div className="mt-5 flex items-center justify-center gap-1">
        <h1 className="text-[46px] leading-none font-black tracking-tight text-[#0B1F17]">Wanted</h1>
        <span className="text-[46px] leading-none font-black text-[#16A34A]">.pi</span>
      </div>
      <div className="mt-3 h-7 flex justify-center overflow-hidden">
        <p className="text-[17px] font-black text-[#16A34A] whitespace-nowrap overflow-hidden border-r-2 border-[#16A34A] animate-[typeOnce_2.8s_steps(28)_forwards]">Arayan bulur, çalışan kazanır.</p>
      </div>
      <p className="mt-2 text-sm text-[#667085] max-w-xs leading-relaxed opacity-0 animate-[fadeInText_1s_ease-out_2.7s_forwards]">Pi ekosistemi için sade, hızlı ve güven veren hizmet pazarı.</p>
      <style>{`
        @keyframes orbitSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes orbitReverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        @keyframes typeOnce {
          from { width: 0; }
          to { width: 270px; }
        }
        @keyframes fadeInText {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

function LandingRoleButton({ title, desc, icon, tone, onClick }: any) {
  const style = tone === 'buyer'
    ? 'bg-gradient-to-br from-[#FFF7ED] to-white border-[#FDBA74] text-[#C2410C]'
    : 'bg-gradient-to-br from-[#ECFDF3] to-white border-[#86EFAC] text-[#0B5E37]';

  return (
    <button
      onClick={onClick}
      className={`w-full rounded-[30px] border ${style} p-4 flex items-center gap-4 text-left shadow-[0_18px_45px_rgba(15,23,42,0.08)] active:scale-[0.99]`}
    >
      <div className="w-16 h-16 rounded-3xl bg-white flex items-center justify-center shadow-sm text-[#12864F]">
        {icon}
      </div>
      <div className="flex-1">
        <h3 className="text-[26px] leading-tight font-black text-[#101828]">{title}</h3>
        <p className="text-sm text-[#667085] mt-1 leading-snug">{desc}</p>
      </div>
      <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center text-[#475467]"><ChevronRight size={22} /></div>
    </button>
  );
}

function LandingMiniTrust({ label }: any) {
  return (
    <div className="rounded-2xl bg-white/85 border border-white px-2 py-3 text-center shadow-sm">
      <div className="text-[#16A34A] font-black text-lg">✓</div>
      <div className="text-[11px] font-black text-[#475467] leading-tight">{label}</div>
    </div>
  );
}

function LandingMenuAction({title,desc,emoji,onClick}:any){
  return <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left hover:bg-[#EAF8F0] focus-visible:bg-[#EAF8F0]">
    <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#EAF8F0] text-base">{emoji}</span>
    <span className="flex-1"><span className="block text-sm font-bold text-[#101828]">{title}</span>
    <span className="block text-[11px] leading-4 text-[#667085]">{desc}</span></span>
    <ChevronRight size={16} color="#12864F"/>
  </button>
}

function PiTestPaymentCard({ onClick, status, busy }: { onClick: () => void; status: string; busy: boolean }) {
  return (
    <div className="mb-5 rounded-[28px] bg-white border border-[#D1FADF] shadow-[0_14px_40px_rgba(15,23,42,0.07)] p-4">
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-2xl bg-[#27C267] text-white flex items-center justify-center font-black">π</div>
        <div className="flex-1">
          <h3 id="test-payment" tabIndex={-1} className="font-black text-[#101828] text-lg">Pi Test Ödeme</h3>
          <p className="text-sm text-[#667085] mt-1">Önce bekleyen işlem kontrol edilir. Yeni ödeme için ayrıca onay vermen gerekir.</p>
        </div>
      </div>
      <button
        disabled={busy}
        onClick={onClick}
        className="w-full mt-4 py-4 rounded-2xl bg-[#111] text-white font-black active:scale-[0.99]"
      >
        {busy ? "Kontrol ediliyor…" : "Testnet • 0,001 test Pi"}
      </button>
      {status && <p className="mt-3 text-sm font-bold text-[#15803D]">{status}</p>}
    </div>
  );
}

function PiDomainValidationHidden() {
  return (
    <div
      id="pi-domain-validation"
      data-validation-key={PI_DOMAIN_VALIDATION_KEY}
      style={{ display: 'none' }}
    >
      {PI_DOMAIN_VALIDATION_KEY}
    </div>
  );
}

function Shell({ children, t, role, setRole, setPage }: any) {
  return (
    <div className="h-screen bg-[radial-gradient(circle_at_top_left,#EAF8F0_0,#F7F8FA_34%,#F3F5F7_100%)] text-[#101828] overflow-hidden">
      <PiDomainValidationHidden />
      <div className="max-w-md mx-auto h-full flex flex-col relative bg-[#F8FAFC]/95 shadow-[0_24px_80px_rgba(15,23,42,0.10)] border-x border-white/70">
        <header className="px-5 pt-5 pb-3 bg-white/75 backdrop-blur-xl border-b border-white/80 sticky top-0 z-20">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setRole(null)}
              className="text-left flex items-center gap-3 active:scale-[0.99] transition-transform"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0B5E37] via-[#12864F] to-[#00B86B] shadow-[0_10px_30px_rgba(39,194,103,0.28)] flex items-center justify-center text-white border border-white/80">
                <Home size={20} />
              </div>
              <div>
                <h1 className="text-[24px] leading-tight font-black text-[#101828] tracking-tight text-[#101828] leading-none">{t.app}</h1>
                <p className="text-xs text-[#15803D] font-bold mt-1">{role === 'buyer' ? t.buyer : role === 'provider' ? t.provider : t.admin}</p>
              </div>
            </button>
            <span className="text-[11px] font-bold text-[#667085] bg-white border border-[#EAECF0] px-3 py-1.5 rounded-full shadow-sm">{role === 'buyer' ? 'Hizmet Alan' : role === 'provider' ? 'Hizmet Veren' : 'Admin'}</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto px-5 pb-32 pt-3">{children}</main>
      </div>
    </div>
  );
}


function PremiumWantedHero({ role }: any) {
  return (
    <div className="relative text-center py-8">
      <div className="relative mx-auto w-36 h-36 rounded-full bg-gradient-to-br from-[#062B1F] via-[#0B5E37] to-[#0ABF6A] shadow-[0_0_45px_rgba(39,194,103,0.35)] flex items-center justify-center">
        <div className="absolute inset-[-10px] rounded-full border-2 border-[#60A5FA]/50 animate-[spinSlow_7s_linear_infinite]" />
        <div className="absolute inset-[-20px] rounded-full border-[3px] animate-[spinReverse_10s_linear_infinite]" style={{ borderColor: '#EF4444 transparent #60A5FA #EF4444' }} />
        <div className="absolute inset-[-32px] rounded-full animate-[spinSlow_9s_linear_infinite]">
          {Array.from({ length: 16 }).map((_, i) => (
            <span key={i} className="absolute left-1/2 top-1/2 h-[3px] w-7 origin-left rounded-full bg-[#60A5FA]/70 shadow-[0_0_14px_rgba(96,165,250,0.9)]" style={{ transform: `rotate(${i * 22.5}deg) translateX(68px)` }} />
          ))}
        </div>
        <span className="text-7xl font-black text-[#2563EB] drop-shadow-[0_0_14px_rgba(96,165,250,0.85)]">W</span>
      </div>

      <div className="mt-5 flex items-center justify-center gap-2">
        <h1 className="text-5xl font-black tracking-tight text-[#111]">Wanted</h1>
        <span className="text-5xl font-black text-[#27C267]">.pi</span>
      </div>

      <div className="h-8 mt-3 overflow-hidden">
        <p className="text-lg font-black text-[#27C267] animate-[typeOnce_2.8s_steps(28)_forwards] whitespace-nowrap mx-auto border-r-2 border-[#27C267] max-w-fit">
          Arayan bulur, çalışan kazanır.
        </p>
      </div>

      <style>{`
        @keyframes spinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spinReverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        @keyframes typeOnce {
          from { width: 0; }
          to { width: 270px; }
        }
      `}</style>
    </div>
  );
}

function BuyerNeoHome({ t, query, setQuery, trendServices, sections, filteredServices, onSelectService }: any) {
  const liveResults = query.trim() ? filteredServices.slice(0, 10) : [];
  return (
    <div className="space-y-8">
      <div className="pt-4 text-center">
        <div className="inline-flex items-center gap-3 mb-5 px-4 py-3 rounded-[28px] bg-white/85 border border-[#EAECF0] shadow-[0_12px_32px_rgba(15,23,42,0.08)]">
          <div className="w-10 h-10 rounded-full bg-[#27C267] flex items-center justify-center text-white font-black">W</div>
          <div className="text-left">
            <h1 className="text-[34px] leading-none font-black tracking-tight text-[#101828] whitespace-nowrap overflow-hidden border-r-2 border-[#27C267] animate-[buyerTitleType_1.9s_steps(16)_forwards]">Wanted.pi</h1>
            <p className="text-xs font-bold text-[#16A34A] mt-1">Doğru hizmeti bul, talebini oluştur.</p>
          </div>
        </div>
        <style>{`
          @keyframes buyerTitleType {
            from { width: 0; }
            to { width: 178px; }
          }
          @keyframes buyerMiniSlide {
            0% { transform: translateX(0); }
            28% { transform: translateX(0); }
            36% { transform: translateX(-100%); }
            64% { transform: translateX(-100%); }
            72% { transform: translateX(-200%); }
            100% { transform: translateX(-200%); }
          }
        `}</style>

        <div className="mb-4 overflow-hidden rounded-[28px] border border-[#FDBA74]/70 bg-white shadow-[0_12px_32px_rgba(194,65,12,0.08)]">
          <div className="flex w-[300%] animate-[buyerMiniSlide_8s_ease-in-out_infinite]">
            {[
              { title: 'Talep oluştur', text: 'İhtiyacını yaz, uygun hizmet verenler teklif versin.', icon: '📝', bg: 'from-[#FFF7ED] to-white', color: '#C2410C' },
              { title: 'Teklifleri karşılaştır', text: 'Fiyat, deneyim ve belge durumuna göre seç.', icon: '⚖️', bg: 'from-[#EFF6FF] to-white', color: '#1D4ED8' },
              { title: 'Güvenli ilerle', text: 'Pi destekli, KYC hedefli hizmet pazarı.', icon: '🛡️', bg: 'from-[#ECFDF3] to-white', color: '#15803D' },
            ].map((x) => (
              <div key={x.title} className={`w-1/3 shrink-0 p-4 bg-gradient-to-br ${x.bg} flex items-center gap-3 text-left`}>
                <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-2xl shadow-sm">{x.icon}</div>
                <div>
                  <h3 className="font-black text-[#101828] text-lg">{x.title}</h3>
                  <p className="text-xs text-[#667085] leading-snug">{x.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative rounded-full bg-white p-2 shadow-[0_12px_32px_rgba(15,23,42,0.12)] border border-gray-100 flex items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Hangi hizmete ihtiyacın var?"
            className="flex-1 px-5 py-4 outline-none text-lg bg-transparent text-[#111] placeholder:text-gray-400"
          />
          <button className="w-14 h-14 rounded-full bg-[#27C267] text-white flex items-center justify-center shadow-lg">
            <Search size={26} />
          </button>
        </div>

        {liveResults.length > 0 && (
          <div className="mt-3 rounded-[28px] bg-white shadow-[0_18px_45px_rgba(0,0,0,0.12)] border border-gray-100 overflow-hidden text-left">
            <div className="px-5 py-3 flex items-center justify-between border-b border-gray-100">
              <span className="font-black text-[#111]">Uygun hizmetler</span>
              <span className="text-sm text-[#27C267] font-black">{filteredServices.length} eşleşme</span>
            </div>
            {liveResults.map((s: Service) => (
              <ServiceSearchResult key={s.id} service={s} onClick={() => onSelectService(s)} />
            ))}
          </div>
        )}
      </div>

      {!query.trim() && (
        <>
          <ServiceRow title="Trend Olan Hizmetler" services={trendServices} onSelect={onSelectService} />
          {sections.filter((section: any) => section.title !== 'Trend Hizmetler').map((section: any) => (
            <ServiceRow key={section.title} title={section.title} services={section.services} onSelect={onSelectService} />
          ))}
        </>
      )}
    </div>
  );
}

function ServicePhoto({ service, compact = false }: any) {
  return (
    <div className={`${compact ? 'w-16 h-14 rounded-2xl' : 'h-28 rounded-[22px]'} relative overflow-hidden bg-[#EAF8F0] shadow-sm border border-gray-100`}>
      <img
        src={service.image || IMG.digital}
        alt={service.title}
        className="absolute inset-0 w-full h-full object-cover"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-black/0 to-white/5" />
    </div>
  );
}

function ServiceRow({ title, services, onSelect }: any) {
  return (
    <section>
      <h2 className="text-[28px] leading-tight font-black text-[#101828] mb-4 text-[#111]">{title}</h2>
      <div className="flex gap-5 overflow-x-auto pb-3 -mx-1 px-1">
        {services.map((service: Service) => (
          <button key={service.id} onClick={() => onSelect(service)} className="shrink-0 w-44 text-left">
            <ServicePhoto service={service} />
            <p className="mt-3 text-xl font-black text-[#101828] leading-tight text-[#111]">{service.title}</p>
            <p className="text-sm text-[#667085]">{service.sector}</p>
          </button>
        ))}
      </div>
    </section>
  );
}

function ServiceSearchResult({ service, onClick }: any) {
  return (
    <button onClick={onClick} className="w-full px-4 py-3 hover:bg-[#F8FAFC] flex items-center gap-3 text-left border-b last:border-b-0 border-gray-100">
      <ServicePhoto service={service} compact />
      <div className="flex-1">
        <h3 className="font-black text-lg text-[#111]">{service.title}</h3>
        <p className="text-sm text-[#667085]">{service.sector}</p>
      </div>
      <ChevronRight className="text-gray-400" />
    </button>
  );
}

function ServiceTile({ service, onClick }: any) {
  return (
    <button onClick={onClick} className="text-left rounded-3xl bg-white p-4 shadow-sm border border-gray-100">
      <ServicePhoto service={service} />
      <h3 className="font-black mt-3 text-lg text-[#111]">{service.title}</h3>
      <p className="text-sm text-[#667085]">{service.sector}</p>
    </button>
  );
}

function RequestWizard({ en, t, service, onSave }: any) {
  const [form, setForm] = useState({ budget: '', date: '', description: '' });
  const update = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));
  return (
    <div className="space-y-4">
      <div><p className="text-sm text-[#27C267] font-bold">Seçilen Hizmet</p><h2 className="text-[28px] leading-tight font-black text-[#101828]">{service.icon} {service.title}</h2><p className="text-[#667085]">{service.sector}</p></div>
      <Input label={t.budget} value={form.budget} onChange={(v: string) => update('budget', v)} />
      <Input label={t.date} value={form.date} onChange={(v: string) => update('date', v)} />
      <ServiceDetails en={en} job={service.title} value={form.description} change={v=>update("description",v)} />
      <button onClick={() => onSave(form)} className="w-full py-4 rounded-2xl bg-[#27C267] text-white font-black text-lg">{t.createRequest}</button>
    </div>
  );
}

function RequiredProfile({ t, onGoProfile }: any) {
  return (
    <div className="space-y-4">
      <div className="w-16 h-16 rounded-3xl bg-[#FFF4EA] text-[#FF7A00] flex items-center justify-center"><User size={32} /></div>
      <h2 className="text-[24px] leading-tight font-black text-[#101828]">{t.completeProfile}</h2>
      <p className="text-[#667085]">Ad soyad ve konum bilgisi tamamlanınca talep oluşturabilirsin.</p>
      <button onClick={onGoProfile} className="w-full py-4 rounded-2xl bg-[#27C267] text-white font-black">Profili Doldur</button>
    </div>
  );
}

function BuyerJobs({ t, requests, offers, onOfferClick }: any) {
  return (
    <div className="space-y-4">
      <h2 className="text-[28px] leading-tight font-black text-[#101828]">{t.jobs}</h2>
      {requests.length === 0 ? <EmptyState title="Henüz talep yok" text="Hizmet Al ekranından ilk talebini oluştur." /> : requests.map((r: RequestItem) => {
        const count = offers.filter((o: OfferItem) => o.requestId === r.id).length;
        return (
          <div key={r.id} className="rounded-[30px] bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] border border-[#EAECF0]">
            <h3 className="text-xl font-black text-[#101828]">{r.title}</h3>
            <p className="text-[#667085]">{r.sector} / {r.job}</p>
            <p className="mt-2">{r.description}</p>
            <div className="mt-3 flex justify-between">
              <span className="font-black text-[#27C267]">{r.budget || '-'}</span>
              <span className="text-sm bg-[#EAF8F0] text-[#27C267] rounded-full px-3 py-1">{count} teklif</span>
            </div>
            {count > 0 && <button onClick={() => onOfferClick(offers.find((o: OfferItem) => o.requestId === r.id))} className="w-full mt-4 py-3 rounded-2xl bg-[#111] text-white font-black">Gelen Teklifleri Gör</button>}
          </div>
        );
      })}
    </div>
  );
}

function BuyerIncomingOffers({ t, offers, jobs, reviews, escrows, updateEscrowStatus, completeJob, onReview, selectOffer, ignoreOffer }: any) {
  return (
    <div className="space-y-5">
      <h2 className="text-[28px] leading-tight font-black text-[#101828]">{t.incomingOffers}</h2>

      <ActiveJobsPanel
        t={t}
        jobs={jobs}

        escrows={escrows}
        updateEscrowStatus={updateEscrowStatus}



        completeJob={completeJob}
        reviews={reviews}
        onReview={onReview}
        mode="buyer"
      />

      {offers.length === 0 ? <EmptyState title="Henüz teklif yok" text="Talep oluşturunca gelen teklifler burada görünür." /> : offers.map((o: OfferItem) => (
        <OfferCard key={o.id} offer={o} t={t} selectOffer={selectOffer} ignoreOffer={ignoreOffer} />
      ))}
    </div>
  );
}

function OfferDetail({ t, offer, selectOffer, ignoreOffer }: any) {
  return (
    <div className="space-y-4">
      <h2 className="text-[24px] leading-tight font-black text-[#101828]">{offer.company}</h2>
      <p className="text-[#667085]">{offer.providerName} • {offer.experience}</p>
      <div className="rounded-3xl bg-[#F8FAFC] p-4"><b>{offer.price}</b><p className="whitespace-pre-wrap">{offer.message}</p></div>
      <Conversation id={offer.id}/>
      <button onClick={() => selectOffer(offer.id)} className="w-full py-4 rounded-2xl bg-[#27C267] text-white font-black">{t.selectOffer}</button>
      <button onClick={() => ignoreOffer(offer.id)} className="w-full py-4 rounded-2xl bg-gray-200 text-[#111] font-black">{t.ignoreOffer}</button>
    </div>
  );
}

function OfferCard({ offer, t, selectOffer, ignoreOffer }: any) {
  return (
    <div className="rounded-[30px] bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] border border-[#EAECF0]">
      <h3 className="text-xl font-black text-[#101828]">{offer.company}</h3>
      <p className="text-[#667085]">{offer.requestTitle}</p>
      <p className="mt-2 whitespace-pre-wrap">{offer.message}</p>
      {offer.status!=="selected"&&offer.status!=="completed"&&<Conversation id={offer.id}/>}
      <div className="mt-3 flex justify-between"><b className="text-[#27C267]">{offer.price}</b><span>{offer.status}</span></div>
      {offer.status==="pending"&&<div className="grid grid-cols-2 gap-2 mt-4">
        <button onClick={() => selectOffer(offer.id)} className="py-3 rounded-2xl bg-[#27C267] text-white font-black">{t.selectOffer}</button>
        <button onClick={() => ignoreOffer(offer.id)} className="py-3 rounded-2xl bg-gray-200 font-black">{t.ignoreOffer}</button>
      </div>}
    </div>
  );
}


function TrustBadge({ active, label }: any) {
  return (
    <div className={`rounded-2xl px-3 py-3 border text-sm font-black flex items-center gap-2 ${active ? 'bg-[#00FFAA]/12 border-[#00FFAA]/35 text-[#B7FFE1]' : 'bg-white/5 border-white/10 text-gray-400'}`}>
      {active ? <CheckCircle size={17} /> : <ShieldCheck size={17} />}
      {label} {active ? '✔' : 'Bekliyor'}
    </div>
  );
}

function ProviderHome({ en, t, profile, providerReady, providerVerified, providerRating, documents, reviews, updateProfile, saveProfile, submitDocument }: any) {
  const approvedDocs = documents?.filter((d: DocumentItem) => d.status === 'approved') || [];
  const pendingDocs = documents?.filter((d: DocumentItem) => d.status === 'pending') || [];
  const rejectedDocs = documents?.filter((d: DocumentItem) => d.status === 'rejected') || [];
  const trustScore = Math.min(100,
    (profile.fullName ? 15 : 0) +
    (profile.location ? 15 : 0) +
    (profile.experience ? 15 : 0) +
    (profile.profession ? 10 : 0) +
    (profile.company ? 10 : 0) +
    (profile.services?.length ? 10 : 0) +
    (approvedDocs.length ? 20 : 0) +
    (providerRating.count ? 5 : 0)
  );

  return (
    <div className="space-y-5">
      <PremiumWantedHero role="provider" />

      {!providerReady && <div className="rounded-3xl bg-[#FFF4EA] p-5 border border-[#FFD0A3]"><h2 className="text-[24px] leading-tight font-black text-[#101828] text-[#FF7A00]">{t.completeProvider}</h2><p className="text-[#475467] mt-1">Ad soyad, firma/şahıs ve meslek bilgilerini doldur.</p></div>}
      <div className="rounded-[30px] bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] border border-[#EAECF0]">
        <h2 className="text-[28px] leading-tight font-black text-[#101828]">Hizmet Veren Paneli</h2>
        <p className="text-[#667085] mt-1">{providerReady ? (providerVerified ? 'Profil aktif ve doğrulanmış.' : 'Profil aktif, belge onayı bekleyebilir.') : 'Kayıt eksik.'}</p>
        <div className="grid grid-cols-3 gap-3 mt-4"><MiniStat icon={<Star />} label={providerRating.count ? providerRating.avg : 'Yeni'} /><MiniStat icon={<Briefcase />} label={profile.services.length} /><MiniStat icon={providerVerified ? <BadgeCheck /> : <ShieldCheck />} label={providerVerified ? 'Onaylı' : 'Pending'} /></div>
        {providerVerified && <div className="mt-4 rounded-2xl bg-[#EAF8F0] border border-[#27C267] p-3 flex items-center gap-2 text-[#15803D] font-black"><BadgeCheck size={20} /> Doğrulanmış Uzman rozeti aktif</div>}
        {!providerVerified && documents?.length > 0 && <div className="mt-4 rounded-2xl bg-[#FFF4EA] border border-[#FFD0A3] p-3 text-[#FF7A00] font-black">{documents.length} belge admin onayı bekliyor</div>}
      </div>

      <div className="rounded-[32px] bg-[#0B1220] text-white p-5 shadow-lg border border-[#1F2937]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[#00FFAA] font-black text-sm">Wanted Trust</p>
            <h3 className="text-[28px] leading-tight font-black text-[#101828] mt-1">{trustScore}/100 Güven Puanı</h3>
            <p className="text-gray-300 text-sm mt-1">Profil, belge, cüzdan ve yorumlara göre demo güven skoru.</p>
          </div>
          <div className="w-20 h-20 rounded-full bg-[#00FFAA]/15 border border-[#00FFAA]/40 flex items-center justify-center">
            <ShieldCheck className="text-[#00FFAA]" size={34} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-4">
          <TrustBadge active={Boolean(profile.location)} label="Konum" />
          <TrustBadge active={Boolean(profile.experience)} label="Deneyim" />
          <TrustBadge active={Boolean(profile.profession)} label="Meslek" />
          <TrustBadge active={approvedDocs.length > 0} label="Belge" />
        </div>
      </div>

      <ProviderReviewSummary t={t} rating={providerRating} reviews={reviews} />

      <div className="rounded-[30px] bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] border border-[#EAECF0] space-y-3">
        <h3 className="text-xl font-black text-[#101828]">Hizmet Veren Kaydı</h3>
        <ProfileField title={en?'Full name':'Ad soyad'} value={profile.fullName} change={v=>updateProfile("fullName",v)}/>
        <ProfileField title={en?'Business or professional name':'Firma veya bireysel çalışma adı'} value={profile.company} change={v=>updateProfile("company",v)}/>
        <ProfessionFields en={en} services={allServices} profile={profile} update={updateProfile} />
        <ProfileField title={en?'Experience':'Deneyim'} value={profile.experience} change={v=>updateProfile("experience",v)}/>
        <ProfileField title={en?'Qualifications':'Sertifikalar'} value={profile.certificates} change={v=>updateProfile("certificates",v)}/>
        <div className="rounded-2xl bg-[#F8FAFC] border border-gray-100 p-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#EAF8F0] text-[#27C267] flex items-center justify-center shrink-0">
              <Upload size={22} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-black text-[#111]">Sertifika / Belge Dosyası</p>
              <p className="text-sm text-[#667085] mt-1">Diploma, ustalık belgesi, sertifika veya izin belgesini galeriden seçebilirsin.</p>
              {profile.certificates && <p className="text-xs text-[#15803D] font-black mt-2 truncate">Seçili belge: {profile.certificates}</p>}
            </div>
          </div>
          <label className="mt-3 block w-full py-3 rounded-2xl bg-[#27C267] text-white text-center font-black cursor-pointer shadow-sm">
            Galeriden Sertifika / Belge Seç
            <input
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {

                  submitDocument(file, 'Sertifika / Belge', profile.profession || 'Hizmet Veren Profili');
                }
              }}
            />
          </label>
        </div>
        <button disabled={!profile.fullName?.trim()} onClick={saveProfile} className="w-full rounded-2xl bg-emerald-700 py-3.5 font-bold text-white disabled:opacity-50">{en?"Save profile":"Profili kaydet"}</button>
      </div>

      <div className="rounded-[30px] bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] border border-[#EAECF0]">
        <h3 className="text-xl font-black text-[#101828] mb-3">{t.myServices}</h3>
        <div className="grid grid-cols-2 gap-3">
          {allServices.map((s) => {
            const value = `${s.sector} / ${s.title}`;
            const active = profile.services.includes(value);
            return (
              <button key={s.id} onClick={() => updateProfile('services', active ? profile.services.filter((x: string) => x !== value) : [...profile.services, value])} className={`rounded-2xl p-3 text-left border ${active ? 'bg-[#EAF8F0] border-[#27C267]' : 'bg-[#F8FAFC] border-transparent'}`}>
                <div className="text-3xl">{s.icon}</div><b className="block mt-2">{s.title}</b><p className="text-xs text-[#667085]">{s.sector}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ProviderOffers({ t, offers, jobs, escrows, updateEscrowStatus, completeJob }: any) {
  return (
    <div className="space-y-5">
      <h2 className="text-[28px] leading-tight font-black text-[#101828]">{t.myOffers}</h2>

      <ActiveJobsPanel
        t={t}
        jobs={jobs}

        escrows={escrows}
        updateEscrowStatus={updateEscrowStatus}



        completeJob={completeJob}
        mode="provider"
      />

      {offers.length === 0 ? <EmptyState title="Henüz teklif yok" text="Açık işlerden teklif gönder." /> : offers.map((o: OfferItem) => (
        <div key={o.id} className="rounded-[30px] bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] border border-[#EAECF0]">
          <h3 className="text-xl font-black text-[#101828]">{o.requestTitle}</h3>
          <p className="text-[#667085]">{o.price} • {o.feePaid}</p>
          <p className="whitespace-pre-wrap">{o.message}</p>
          {o.status!=="selected"&&o.status!=="completed"&&<Conversation id={o.id}/>}
          <span className="inline-block mt-3 text-sm bg-[#EAF8F0] text-[#27C267] rounded-full px-3 py-1">{o.status}</span>
        </div>
      ))}
    </div>
  );
}

function ActiveJobsPanel({ t, jobs, reviews, escrows, updateEscrowStatus, completeJob, onReview, mode }: any) {
  const visibleJobs = jobs || [];

  if (!visibleJobs.length) {
    return (
      <div className="rounded-[30px] bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] border border-[#EAECF0] border border-gray-100">
        <h3 className="text-[24px] leading-tight font-black text-[#101828]">{t.activeJobs}</h3>
        <p className="text-[#667085] mt-1">Teklif kartındaki Mesajlaş düğmesiyle görüşmeye başlayabilirsin. Teklif kabul edilince sohbet burada devam eder.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-[24px] leading-tight font-black text-[#101828]">{t.activeJobs}</h3>
      {visibleJobs.map((job: JobItem) => {

        const alreadyReviewed = Array.isArray(reviews) && reviews.some((r: ReviewItem) => String(r.jobId) === String(job.id));
        return (
          <div key={job.id} className="rounded-[30px] bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] border border-[#EAECF0] border border-[#EAF8F0]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-xl font-black text-[#101828]">{job.title}</h4>
                <p className="text-[#667085]">{job.company} • {job.price}</p>
              </div>
              <span className={`text-xs px-3 py-1 rounded-full font-black ${job.status === 'completed' ? 'bg-gray-200 text-gray-700' : 'bg-[#EAF8F0] text-[#27C267]'}`}>
                {job.status === 'completed' ? 'Tamamlandı' : 'İş başladı'}
              </span>
            </div>

            <EscrowMiniPanel job={job} escrows={escrows || []} mode={mode} updateEscrowStatus={updateEscrowStatus} />

            <Conversation id={job.offerId}/>

            {job.status !== 'completed' && (
              <button onClick={() => completeJob(job.id)} className="w-full mt-4 py-3 rounded-2xl bg-[#111] text-white font-black">
                {t.completeJob}
              </button>
            )}

            {job.status === 'completed' && mode === 'buyer' && (
              alreadyReviewed ? (
                <div className="w-full mt-4 py-3 rounded-2xl bg-[#EAF8F0] text-[#15803D] text-center font-black">
                  Yorum ve değerlendirme kaydedildi
                </div>
              ) : (
                <button onClick={() => onReview && onReview(job)} className="w-full mt-4 py-3 rounded-2xl bg-[#27C267] text-white font-black">
                  ⭐ {t.reviewJob}
                </button>
              )
            )}
          </div>
        );
      })}
    </div>
  );
}



function escrowLabel(status: EscrowStatus) {
  const map: Record<EscrowStatus, string> = {
    pending_funding: 'Fon bekleniyor',
    funded: 'Güvenli havuzda',
    provider_assigned: 'Hizmet veren atandı',
    work_started: 'İş başladı',
    work_completed: 'İş tamamlandı',
    customer_approved: 'Müşteri onayladı',
    released: 'Ödeme serbest',
    disputed: 'Sorun bildirildi',
    refunded: 'İade edildi',
  };
  return new Map(Object.entries(map)).get(status) || status;
}

function EscrowMiniPanel({ job, escrows, mode, updateEscrowStatus }: any) {
  const escrow: EscrowItem | undefined = (escrows || []).find((e: EscrowItem) => e.jobId === job.id || e.offerId === job.offerId);
  const status: EscrowStatus = escrow?.status || 'pending_funding';
  const isBuyer = mode === 'buyer';
  return (
    <div className="mt-4 rounded-2xl bg-[#0F172A] text-white p-4 border border-[#1F2937]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#00FFAA] font-black">Wanted Escrow</p>
          <h4 className="text-lg font-black">{escrowLabel(status)}</h4>
          <p className="text-xs text-gray-300 mt-1">Tutar: {escrow?.amount || job.price || '-'} • Demo güvenli ödeme</p>
        </div>
        <Wallet className="text-[#00FFAA]" />
      </div>

      {mode === 'provider' && ['funded', 'work_started', 'work_completed'].includes(status) && (
        <div className="mt-3 rounded-xl bg-[#00FFAA]/10 border border-[#00FFAA]/30 p-3 text-sm font-bold text-[#B6FFE4]">
          Bu işin ödemesi güvenli havuzda tutuluyor.
        </div>
      )}

      {isBuyer && status === 'pending_funding' && (
        <button onClick={() => updateEscrowStatus && updateEscrowStatus(job.id, 'funded')} className="w-full mt-3 py-3 rounded-2xl bg-[#27C267] text-white font-black">
          Güvenli Ödeme Başlat
        </button>
      )}
      {isBuyer && job.status === 'completed' && status === 'funded' && (
        <div className="grid grid-cols-2 gap-2 mt-3">
          <button onClick={() => updateEscrowStatus && updateEscrowStatus(job.id, 'released')} className="py-3 rounded-2xl bg-[#27C267] text-white font-black">
            Ödemeyi Serbest Bırak
          </button>
          <button onClick={() => updateEscrowStatus && updateEscrowStatus(job.id, 'disputed', 'Müşteri sorun bildirdi')} className="py-3 rounded-2xl bg-red-500 text-white font-black">
            Sorun Bildir
          </button>
        </div>
      )}
    </div>
  );
}

function BuyerSettingsPage({ t, profile, setPage, setRole }: any) {
  const menu = [
    { title: t.myProfile, desc: 'Adını ve konumunu düzenle.', icon: '👤', tone: '#8B5CF6', action: () => setPage('profile') },
    { title: 'Şifreler', desc: 'Şifre ve güvenlik tercihlerini yönet.', icon: '🔐', tone: '#7C3AED', action: () => alert('Şifreler demo alanı') },
    { title: 'Ödemeler', desc: 'Testnet ödeme ekranına git', icon: '💳', tone: '#F59E0B', action: () => window.location.assign('/?view=payment#test-payment') },
    { title: t.inviteFriend, desc: 'Pi Browser, Telegram veya WhatsApp ile davet mesajını paylaş.', icon: '🔗', tone: '#06B6D4', action: shareWantedApp },
    { title: t.rateApp, desc: 'Uygulama deneyimini değerlendir.', icon: '⭐', tone: '#EC4899', action: () => alert('Uygulamayı değerlendir demo') },
    { title: 'Wanted ulaş', desc: 'Destek, iletişim ve geri bildirim alanı.', icon: '✉️', tone: '#3B82F6', action: () => alert('Wanted ulaş alanı sonraki güncellemede aktif edilecek.') },
    { title: 'Wanted sor', desc: 'Wanted yardımcı ve sık sorulan sorular.', icon: '❓', tone: '#F97316', action: () => alert('Wanted sor alanı sonraki güncellemede aktif edilecek.') },
    { title: 'Reklam ver', desc: 'Hizmetini daha çok kişiye ulaştır.', icon: '📣', tone: '#F43F5E', action: () => alert('Reklam ver alanı sonraki güncellemede aktif edilecek.') },
  ];

  return (
    <div className="space-y-6">
      <div className="pt-2 flex items-center justify-between">
        <div>
          <p className="text-[#667085]">Merhaba,</p>
          <h2 className="text-[28px] leading-tight font-black text-[#101828]">{profile.fullName || 'Hizmet Alan'}</h2>
        </div>
        <div className="w-20 h-20 rounded-full bg-[#EAF8F0] flex items-center justify-center text-4xl text-[#27C267] shadow-sm">
          W
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl bg-[#EAF8F0]">
        <div className="whitespace-nowrap py-2 text-sm font-black text-[#15803D] animate-[buyerTicker_3s_ease-out_forwards]">
          ✦ Güvenli hizmet bul ✦ Teklifleri karşılaştır ✦ Doğrulanmış uzmanlar ✦ Wanted güvencesi ✦ Şeffaf talep sistemi ✦ Güvenli hizmet bul ✦ Teklifleri karşılaştır ✦ Doğrulanmış uzmanlar ✦
        </div>
        <style>{`
          @keyframes buyerTicker {
            0% { transform: translateX(-55%); }
            100% { transform: translateX(0); }
          }
        `}</style>
      </div>

      <div className="rounded-[34px] bg-gradient-to-br from-[#0F172A] via-[#111827] to-[#042F2E] p-4 shadow-[0_24px_70px_rgba(15,23,42,0.28)] border border-white/10 space-y-3">
        {menu.map((item, idx) => (
          <button
            key={item.title}
            onClick={item.action}
            className="w-full p-4 text-left flex items-center gap-3 rounded-[24px] bg-white/10 border border-white/10 hover:bg-white/15 transition-all animate-[buyerSlide_.35s_ease_forwards] shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]"
            style={{ animationDelay: `${idx * 35}ms` }}
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl text-white shadow-[0_0_24px_rgba(255,255,255,0.18)]" style={{ background: item.tone }}>{item.icon}</div>
            <div className="flex-1">
              <h3 className="font-black text-lg text-white">{item.title}</h3>
              <p className="text-sm text-white/65">{item.desc}</p>
            </div>
            <ChevronRight className="text-white/70" />
          </button>
        ))}
      </div>

      <button onClick={() => setRole(null)} className="w-full py-4 rounded-2xl bg-[#111] text-white font-black">
        {t.logout}
      </button>

      <p className="text-center text-[#667085] text-sm pb-4">{t.version}</p>

      <style>{`
        @keyframes buyerSlide {
          from { opacity: 0; transform: translateX(-18px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}


function ProviderSettingsPage({ t, profile, setPage, setRole }: any) {
  const menu = [
    { title: 'Profilim', desc: 'Ad, firma ve uzmanlık bilgilerini düzenle.', icon: '👤', tone: '#8B5CF6', action: () => setPage('profile') },
    { title: 'Hizmet ekle', desc: 'Yeni meslek/branş ekle, belge yükle ve aktif et.', icon: '➕', tone: '#22C55E', action: () => setPage('serviceAdd') },
    { title: 'Hizmetlerim', desc: 'Aktif hizmetlerini ve belge durumlarını görüntüle.', icon: '💼', tone: '#10B981', action: () => setPage('serviceAdd') },
    { title: 'Ödemeler', desc: 'Testnet ödeme ekranına git', icon: '💳', tone: '#F59E0B', action: () => window.location.assign('/?view=payment#test-payment') },
    { title: 'Şifreler', desc: 'Şifre, bildirim ve güvenlik tercihleri.', icon: '🔐', tone: '#7C3AED', action: () => alert('Şifreler demo alanı') },
    { title: 'Müşteri yorumları', desc: 'Müşterilerin senin hakkında yazdıkları.', icon: '⭐', tone: '#EC4899', action: () => alert('Müşteri yorumları demo alanı') },
    { title: 'Pazarlama profilim', desc: 'Rozet, öne çıkarma ve profesyonel görünürlük.', icon: '🚀', tone: '#F97316', action: () => alert('Pazarlama profili demo alanı') },
    { title: 'Arkadaşına tavsiye et', desc: 'Pi Browser, Telegram veya WhatsApp ile davet mesajını paylaş.', icon: '🔗', tone: '#06B6D4', action: shareWantedApp },
    { title: 'Wanted ulaş', desc: 'Wanted ekibinden destek al.', icon: '✉️', tone: '#3B82F6', action: () => alert('Wanted ulaş demo alanı') },
    { title: 'Wanted sor', desc: 'Yardımcı ve sık sorulan sorular.', icon: '❓', tone: '#F43F5E', action: () => alert('Wanted sor demo alanı') },
  ];

  return (
    <div className="space-y-6 pb-28">
      <div className="rounded-[32px] bg-gradient-to-br from-[#0F172A] via-[#111827] to-[#064E3B] p-5 text-white shadow-lg border border-[#1F2937]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[#00FFAA] text-lg">Merhaba,</p>
            <h2 className="text-4xl font-black">{profile.fullName || 'Hizmet Veren'}</h2>
            <p className="text-gray-300 mt-1">{profile.company || 'Firma / şahıs kaydı'}</p>
          </div>
          <div className="w-20 h-20 rounded-full bg-[#00FFAA]/15 border border-[#00FFAA]/40 flex items-center justify-center text-4xl text-[#00FFAA] font-black">
            W
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl bg-[#111827] border border-[#1F2937] shadow-sm">
        <div className="whitespace-nowrap py-3 text-sm font-black text-[#00FFAA] animate-[providerTicker_3s_ease-out_forwards]">
          ✦ İş fırsatlarını yakala ✦ Belgeli uzman olarak öne çık ✦ 0.314 Pi teklif sistemi ✦ Güvenli müşteri eşleşmesi ✦
        </div>
        <style>{`
          @keyframes providerTicker {
            0% { transform: translateX(-55%); }
            100% { transform: translateX(0); }
          }
        `}</style>
      </div>

      <div className="rounded-[34px] bg-gradient-to-br from-[#0F172A] via-[#111827] to-[#042F2E] p-4 shadow-[0_24px_70px_rgba(15,23,42,0.28)] border border-white/10 space-y-3">
        {menu.map((item, idx) => (
          <button
            key={item.title}
            onClick={item.action}
            className="w-full p-4 text-left flex items-center gap-3 rounded-[24px] bg-white/10 border border-white/10 hover:bg-white/15 transition-all animate-[providerSlide_.35s_ease_forwards] shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]"
            style={{ animationDelay: `${idx * 45}ms` }}
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl text-white shadow-[0_0_24px_rgba(255,255,255,0.18)]" style={{ background: item.tone }}>
              {item.icon}
            </div>
            <div className="flex-1">
              <h3 className="font-black text-xl text-white">{item.title}</h3>
              <p className="text-sm text-white/65 mt-1">{item.desc}</p>
            </div>
            <ChevronRight className="text-white/70" />
          </button>
        ))}
      </div>

      <button onClick={() => setRole(null)} className="w-full py-4 rounded-2xl bg-[#111] text-white font-black">
        Çıkış
      </button>

      <p className="text-center text-[#667085] text-sm pb-4">{t.version}</p>

      <style>{`
        @keyframes providerSlide {
          from { opacity: 0; transform: translateX(-18px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}

function ServiceAddPage({ saveServices,t, profile, documents, updateProfile, showToast, submitDocument }: any) {
  const [q, setQ] = useState('');
  const [selectedCerts, setSelectedCerts] = useState(new Map<string,string>());
  const approvedDocs = documents?.filter((d: DocumentItem) => d.status === 'approved') || [];
  const pendingDocs = documents?.filter((d: DocumentItem) => d.status === 'pending') || [];
  const services = allServices.filter((s) => `${s.title} ${s.sector}`.toLowerCase().includes(q.toLowerCase()));

  function needsCertificate(title: string) {
    return ['Hemşire', 'Doktor', 'Fizyoterapist', 'Psikolog', 'Diyetisyen', 'Hasta Bakıcı', 'Elektrikçi'].some((x) => title.includes(x));
  }

  function uploadedFor(serviceId: string) {
    return Boolean(selectedCerts.get(serviceId) || profile.certificates || approvedDocs.length);
  }

  async function toggleService(s: Service) {
    const value = `${s.sector} / ${s.title}`;
    const active = profile.services.includes(value);

    if (!active && needsCertificate(s.title) && !uploadedFor(s.id)) {
      alert('Bu hizmet için sertifika/diploma/ustalık belgesi yüklenmeden hizmet aktif edilemez.');
      return;
    }

    if(!await saveServices(active ? profile.services.filter((x: string) => x !== value) : [...profile.services, value]))return;
    showToast(active ? 'Hizmet kaldırıldı' : 'Hizmet eklendi');
  }

  return (
    <div className="space-y-5 pb-28">
      <div className="rounded-[32px] bg-gradient-to-br from-[#0F172A] via-[#111827] to-[#064E3B] p-5 text-white shadow-lg">
        <h2 className="text-[28px] leading-tight font-black text-[#101828]">Hizmet Ekle</h2>
        <p className="text-gray-300 mt-2">Her meslek için hizmet profili oluştur. Belge isteyen işlerde galeriden sertifika/diploma yükle.</p>
      </div>

      <div className="grid grid-cols-2 gap-3"><MiniStat icon={<ShieldCheck />} label={`${approvedDocs.length} Onaylı`} /><MiniStat icon={<Upload />} label={`${pendingDocs.length} Bekleyen`} /></div>

      <Input label="Meslek veya hizmet ara..." value={q} onChange={setQ} />

      <div className="space-y-3">
        {services.map((s) => {
          const value = `${s.sector} / ${s.title}`;
          const active = profile.services.includes(value);
          const cert = needsCertificate(s.title);
          const hasCert = uploadedFor(s.id);

          return (
            <div key={s.id} className={`rounded-3xl p-4 border bg-white shadow-sm ${active ? 'border-[#27C267]' : 'border-gray-100'}`}>
              <div className="flex gap-3 items-center">
                <div className="text-4xl">{s.icon}</div>
                <div className="flex-1">
                  <h3 className="text-lg font-black">{s.title}</h3>
                  <p className="text-sm text-[#667085]">{s.sector}</p>
                  {cert && <p className="text-xs text-[#FF7A00] mt-1">Belge / diploma / sertifika istenir</p>}
                  {hasCert && <p className="text-xs text-[#27C267] mt-1">Belge seçildi: {selectedCerts.get(s.id) || 'Profil belgesi'}</p>}
                </div>
                <span className={`text-xs px-3 py-1 rounded-full ${active ? 'bg-[#27C267] text-white' : cert ? 'bg-[#FFF4EA] text-[#FF7A00]' : 'bg-gray-100 text-[#475467]'}`}>
                  {active ? 'Aktif' : cert ? 'Belge gerekli' : 'Ekle'}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2">
                <label className="w-full py-3 rounded-2xl bg-[#F8FAFC] border border-gray-100 text-center font-black cursor-pointer">
                  Galeriden Seç / Belge Yükle
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={async(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if(await submitDocument(file, cert ? 'Sertifika / Diploma / Ustalık Belgesi' : 'Hizmet Belgesi', s.title))setSelectedCerts(prev=>new Map(prev).set(s.id,file.name));
                      }
                    }}
                  />
                </label>

                <button
                  onClick={() => toggleService(s)}
                  className={`w-full py-3 rounded-2xl font-black ${active ? 'bg-gray-200 text-[#111]' : 'bg-[#27C267] text-white'}`}
                >
                  {active ? 'Hizmeti Kaldır' : 'Hizmeti Aktif Et'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProfilePage({ en, t, role, profile, updateProfile, saveProfile }: any) {
  const [professional,choose] = useState(role === 'provider')
  return (
    <div className="space-y-5">
      <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm">
        <ProfileHeader en={en} profile={profile} professional={professional} choose={choose}/>
        <ProfileField title={en?'Full name':'Ad soyad'} value={profile.fullName} change={v=>updateProfile('fullName',v)}/>
        <p className="text-sm text-slate-600">{professional?(en?'Describe your work. Switch to Offer services to send offers.':'Uzmanlığını tanıt. Teklif vermek için Hizmet Ver bölümüne geç.'):(en?'Choose a service for tailored questions. Use a district, no street address.':'Hizmeti seçtiğinde işe özel sorular açılır. Konuma açık adres yerine ilçe yaz.')}</p>
        {professional && <>
          <ProfileField title={en?'Business or professional name':'Firma veya bireysel çalışma adı'} value={profile.company} change={v=>updateProfile('company',v)} />
          <ProfessionFields en={en} services={allServices} profile={profile} update={updateProfile} />
          <ProfileField title={en?'Experience':'Deneyim'} value={profile.experience} change={v=>updateProfile('experience',v)} />
        </>}
        <ProfileField title={en?'District or city':'İlçe veya şehir'} value={profile.location} change={v=>updateProfile("location",v)}/>
        <button disabled={!profile.fullName?.trim()} onClick={saveProfile} className="w-full rounded-2xl bg-emerald-700 py-3.5 font-bold text-white disabled:opacity-50">{en?"Save profile":"Profili kaydet"}</button>
      </div>
    </div>
  );
}


function ReviewForm({ t, job, onSave }: any) {
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState('');

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm text-[#27C267] font-black">Tamamlanan iş</p>
        <h2 className="text-[24px] leading-tight font-black text-[#101828]">{job.title}</h2>
        <p className="text-[#667085]">{job.company} • {job.price}</p>
      </div>

      <div className="rounded-3xl bg-[#F8FAFC] p-4">
        <p className="font-black mb-3">Hizmeti değerlendir</p>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() => setStars(n)}
              className={`w-12 h-12 rounded-2xl flex items-center justify-center ${n <= stars ? 'bg-[#27C267] text-white' : 'bg-white text-gray-400'}`}
            >
              <Star size={24} fill={n <= stars ? 'currentColor' : 'none'} />
            </button>
          ))}
        </div>
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Hizmet kalitesi, iletişim, zamanlama ve memnuniyetini yaz..."
        className="w-full rounded-2xl bg-[#F1F3F5] p-4 outline-none min-h-28"
      />

      <button
        onClick={() => onSave(stars, comment || 'Hizmet tamamlandı, değerlendirme yapıldı.')}
        className="w-full py-4 rounded-2xl bg-[#27C267] text-white font-black text-lg"
      >
        Yorumu Kaydet
      </button>
    </div>
  );
}

function ProviderReviewSummary({ t, rating, reviews }: any) {
  const latest = (rating?.reviews || reviews || []).slice(0, 3);
  return (
    <div className="rounded-[30px] bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] border border-[#EAECF0] border border-[#EAF8F0]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-black text-[#101828]">{t.providerRating}</h3>
          <p className="text-[#667085]">Müşteri yorumları ve güven puanı</p>
        </div>
        <div className="text-right">
          <div className="text-[28px] leading-tight font-black text-[#101828] text-[#27C267]">⭐ {rating?.count ? rating.avg : '-'}</div>
          <p className="text-xs text-[#667085]">{rating?.count || 0} değerlendirme</p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {latest.length === 0 ? (
          <p className="text-sm text-[#667085]">İş tamamlandığında yorum ve puanlar burada görünür.</p>
        ) : latest.map((r: ReviewItem) => (
          <div key={r.id} className="rounded-2xl bg-[#F8FAFC] p-3">
            <div className="flex items-center justify-between">
              <b>{r.jobTitle || 'Tamamlanan iş'}</b>
              <span className="text-[#27C267] font-black">⭐ {r.stars}</span>
            </div>
            <p className="text-sm text-[#475467] mt-1">{r.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminHome({ t, requests, offers, documents, reviews, setDocumentStatus, profile, setRole }: any) {
  const pending = documents.filter((d: DocumentItem) => d.status === 'pending');
  const approved = documents.filter((d: DocumentItem) => d.status === 'approved');

  return (
    <div className="space-y-5">
      <h2 className="text-[28px] leading-tight font-black text-[#101828]">{t.adminPanel}</h2>
      <div className="grid grid-cols-2 gap-3">
        <AdminStat title="Demo Talep" value={requests.length} />
        <AdminStat title="Teklif" value={offers.length} />
        <AdminStat title="Bekleyen Belge" value={pending.length} />
        <AdminStat title="Onaylı Uzman" value={approved.length} />
        <AdminStat title="Yorum" value={reviews.length} />
      </div>

      <div className="rounded-[30px] bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] border border-[#EAECF0] space-y-3">
        <h3 className="text-[24px] leading-tight font-black text-[#101828]">Belge Onay Paneli</h3>
        {documents.length === 0 ? (
          <p className="text-[#667085]">Henüz belge yüklenmedi.</p>
        ) : documents.map((doc: DocumentItem) => (
          <div key={doc.id} className="rounded-2xl bg-[#F8FAFC] p-4 border border-gray-100">
                {doc.fileUrl && <button type="button" className="text-[#27C267] text-sm font-black underline" onClick={async()=>{
                  const response=await fetch('/api/admin',{method:'PUT',headers:{'x-wanted-admin':'1','x-document':doc.fileUrl},redirect:'error'})
                  if(!response.ok){alert('Belgeye erişilemedi');return}
                  const link=document.createElement('a')
                  link.href=URL.createObjectURL(await response.blob())
                  link.download='belge.'+doc.fileUrl.split('.').pop()
                  link.click()
                  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
                }}>Belgeyi aç</button>}
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="font-black text-lg">{doc.fullName || 'Hizmet Veren'}</h4>
                <p className="text-sm text-[#667085]">{doc.company || '-'} • {doc.profession || '-'}</p>
                <p className="text-sm mt-1">{doc.documentType}</p>

              </div>
              <span className={`text-xs px-3 py-1 rounded-full font-black ${doc.status === 'approved' ? 'bg-[#EAF8F0] text-[#15803D]' : doc.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-[#FFF4EA] text-[#FF7A00]'}`}>
                {doc.status === 'approved' ? 'Onaylı' : doc.status === 'rejected' ? 'Reddedildi' : 'Bekliyor'}
              </span>
            </div>
            <div hidden={doc.status !== "pending"} className={doc.status === "pending" ? "grid grid-cols-2 gap-2 mt-3" : "hidden"}>
              <button onClick={() => setDocumentStatus(doc.id, 'approved')} className="py-3 rounded-2xl bg-[#27C267] text-white font-black">Onayla</button>
              <button onClick={() => setDocumentStatus(doc.id, 'rejected')} className="py-3 rounded-2xl bg-gray-200 text-[#111] font-black">Reddet</button>
            </div>
          </div>
        ))}
      </div>

      <button onClick={() => setRole(null)} className="w-full py-4 rounded-2xl bg-[#111] text-white font-black">Admin Çıkış</button>
    </div>
  );
}

function Notifications() {
  return <div className="space-y-4"><h2 className="text-[28px] leading-tight font-black text-[#101828]">Bildirimler</h2><EmptyState title="Henüz bildirim yok" text="Talep ve teklif hareketleri burada görünecek." /></div>;
}

function BottomNav({ unread, role, page, setPage, t }: any) {
  const items = role === 'buyer'
    ? [
        { key: 'neoHome', label: t.buyer, icon: Search },
        { key: 'jobs', label: t.jobs, icon: Briefcase },
        { key: 'offers', label: unread ? t.offers+' ('+unread+')' : t.offers, icon: FileText },
        { key: 'settings', label: 'Ayarlar', icon: User },
      ]
    : [
        { key: 'providerHome', label: 'Panel', icon: Search },
        { key: 'jobs', label: t.openJobs, icon: Briefcase },
        { key: 'offers', label: unread ? t.offers+' ('+unread+')' : t.offers, icon: FileText },
        { key: 'settings', label: 'Ayarlar', icon: User },
      ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 px-4 pb-4 pointer-events-none">
      <div className="max-w-md mx-auto grid grid-cols-4 gap-1 rounded-[28px] bg-[#0F172A]/92 backdrop-blur-xl border border-white/10 shadow-[0_18px_45px_rgba(15,23,42,0.35)] p-2 pointer-events-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const active = page === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setPage(item.key)}
              className={`py-2.5 rounded-2xl flex flex-col items-center gap-1 transition-all ${active ? 'bg-[#27C267] text-white shadow-[0_0_18px_rgba(39,194,103,0.45)]' : 'text-white/55 hover:bg-white/10 hover:text-white'}`}
            >
              <Icon size={22} strokeWidth={active ? 2.8 : 2.2} />
              <span className="text-[11px] font-black leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}


function PremiumSplashHero({ t }: any) {
  const slides = [
    { icon: '🟢', title: 'Güvenli hizmet bul', desc: 'Aradığın hizmeti hızlıca seç, talebini oluştur.' },
    { icon: '💼', title: 'Belgeli uzmanlarla çalış', desc: 'Hizmet verenler branş ve belgeye göre ayrılır.' },
    { icon: '⚡', title: 'Teklifleri karşılaştır', desc: 'Gelen teklifleri fiyat, deneyim ve açıklamaya göre seç.' },
    { icon: '💎', title: 'Wanted.pi premium pazar', desc: 'Web3 hazır, Pi destekli hizmet pazarı deneyimi.' },
  ];

  return (
    <div className="text-center mb-6 relative overflow-hidden rounded-[32px] bg-gradient-to-br from-white via-[#F8FFFB] to-[#F5FAF7] p-5 shadow-[0_22px_60px_rgba(15,23,42,0.10)] border border-white">
      <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-[#27C267]/12 blur-3xl pointer-events-none" />

      <div className="relative mx-auto w-40 h-40 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#052E1F] via-[#075C3A] to-[#0AA765] shadow-[0_0_55px_rgba(39,194,103,0.36)] animate-[heroPulse_3s_ease-in-out_infinite]" />
        <div className="absolute inset-[10px] rounded-full border-[5px] border-[#F4D06F]/85 shadow-[inset_0_0_20px_rgba(255,255,255,0.18)]" />
        <div className="absolute inset-[-8px] rounded-full border-2 border-[#27C267]/45 animate-[orbitSpin_7s_linear_infinite]" />
        <div className="absolute inset-[-22px] rounded-full border border-[#F4D06F]/35 animate-[orbitReverse_10s_linear_infinite]" />
        <div className="absolute inset-[-30px] rounded-full border-[3px] animate-[orbitReverse_5.8s_linear_infinite]" style={{ borderColor: '#EF4444 transparent #F59E0B #EF4444' }} />
        <div className="absolute w-[118%] h-8 rounded-full border border-[#8CFFBF]/60 rotate-[-10deg] shadow-[0_0_18px_rgba(39,194,103,0.45)] animate-[orbitSpin_9s_linear_infinite]" />
        <div className="absolute w-5 h-5 rounded-full bg-white shadow-[0_0_18px_rgba(39,194,103,0.9)] left-2 top-[52%]" />
        <div className="absolute w-4 h-4 rounded-full bg-white shadow-[0_0_18px_rgba(39,194,103,0.9)] right-5 top-[56%]" />
        <span className="relative text-[76px] leading-none font-black text-white drop-shadow-[0_6px_8px_rgba(0,0,0,0.32)] animate-[wRotate_8s_linear_infinite]">
          W
        </span>
      </div>

      <div className="mt-5 flex items-center justify-center gap-1">
        <h1 className="text-5xl font-black tracking-tight text-[#0B1F17]">Wanted</h1>
        <span className="text-5xl font-black text-[#16A34A]">.pi</span>
      </div>

      <div className="h-8 mt-3 overflow-hidden flex justify-center">
        <p className="text-xl font-black text-[#101828] text-[#16A34A] animate-[typeOnce_2.8s_steps(28)_forwards] whitespace-nowrap border-r-2 border-[#16A34A]">
          Arayan bulur, çalışan kazanır.
        </p>
      </div>

      <div className="relative mt-5 h-[86px] overflow-hidden rounded-[24px] bg-white/85 border border-[#EAECF0] shadow-sm">
        <div className="absolute inset-0 animate-[slideDeck_16s_ease-in-out_infinite]">
          {slides.map((s, i) => (
            <div key={i} className="h-[86px] flex items-center gap-3 px-4 text-left">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF8F0] flex items-center justify-center text-2xl">
                {s.icon}
              </div>
              <div>
                <h3 className="text-lg font-black text-[#111]">{s.title}</h3>
                <p className="text-sm text-[#667085]">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes wRotate {
          0% { transform: rotateY(0deg) rotateZ(0deg); }
          100% { transform: rotateY(360deg) rotateZ(360deg); }
        }
        @keyframes orbitSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes orbitReverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        @keyframes heroPulse {
          0%, 100% { filter: brightness(1); transform: scale(1); }
          50% { filter: brightness(1.18); transform: scale(1.025); }
        }
        @keyframes typeOnce {
          from { width: 0; opacity: 1; }
          to { width: 285px; opacity: 1; }
        }
        @keyframes slideDeck {
          0%, 18% { transform: translateY(0); }
          25%, 43% { transform: translateY(-86px); }
          50%, 68% { transform: translateY(-172px); }
          75%, 93% { transform: translateY(-258px); }
          100% { transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}


function RoleCard({ icon, title, desc, color, onClick }: any) {
  const tone = color === 'green'
    ? 'from-[#ECFDF3] to-white border-[#B7EACB] text-[#0B5E37]'
    : color === 'orange'
      ? 'from-[#FFF7ED] to-white border-[#FED7AA] text-[#C2410C]'
      : 'from-white to-[#F8FAFC] border-[#EAECF0] text-[#101828]';
  return (
    <button
      onClick={onClick}
      className={`w-full mb-4 rounded-[30px] border bg-gradient-to-br ${tone} p-5 text-left flex items-center gap-4 shadow-[0_18px_45px_rgba(15,23,42,0.08)] active:scale-[0.99] transition-all hover:-translate-y-0.5`}
    >
      <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center shadow-sm text-[#12864F]">{icon}</div>
      <div className="flex-1">
        <h3 className="text-[22px] leading-tight font-black text-[#101828]">{title}</h3>
        <p className="text-sm text-[#667085] mt-1 leading-snug">{desc}</p>
      </div>
      <div className="w-9 h-9 rounded-full bg-white/80 flex items-center justify-center text-[#475467]"><ChevronRight size={20} /></div>
    </button>
  );
}

function Input({ label, value, onChange }: any) {
  return <input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={label} className="w-full rounded-2xl bg-white border border-[#EAECF0] px-4 py-4 outline-none text-base shadow-sm focus:border-[#27C267] focus:ring-4 focus:ring-[#27C267]/10 transition-all" />;
}

function BottomSheet({ children, onClose }: any) {
  return <div onClick={onClose} className="fixed inset-0 bg-[#101828]/55 backdrop-blur-sm z-50 flex items-end"><div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-md mx-auto rounded-t-[34px] bg-white p-6 pb-12 max-h-[88vh] overflow-y-auto shadow-[0_-22px_60px_rgba(15,23,42,0.24)]"><button onClick={onClose} className="absolute right-5 top-5 w-10 h-10 rounded-full bg-[#F2F4F7] flex items-center justify-center"><X size={20} /></button>{children}</div></div>;
}

function EmptyState({ title, text }: any) {
  return <div className="rounded-[30px] bg-white p-8 text-center shadow-[0_14px_40px_rgba(15,23,42,0.06)] border border-[#EAECF0]"><div className="w-16 h-16 mx-auto rounded-2xl bg-[#EAF8F0] flex items-center justify-center text-[#27C267] mb-4"><FileText /></div><h3 className="text-xl font-black text-[#101828] text-[#101828]">{title}</h3><p className="text-[#667085] mt-2 text-sm leading-relaxed">{text}</p></div>;
}

function MiniStat({ icon, label }: any) {
  return <div className="rounded-2xl bg-white border border-[#EAECF0] p-3 text-center shadow-sm"><div className="text-[#27C267] flex justify-center mb-1">{icon}</div><b className="text-sm text-[#101828]">{label}</b></div>;
}

function AdminStat({ title, value }: any) {
  return <div className="rounded-[28px] bg-white border border-[#EAECF0] p-5 shadow-[0_14px_35px_rgba(15,23,42,0.06)]"><p className="text-[#667085] text-sm font-semibold">{title}</p><b className="text-3xl text-[#101828]">{value}</b></div>;
}

function Toast({ message }: any) {
  return <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] bg-[#101828] text-white px-5 py-3 rounded-2xl font-black shadow-[0_18px_45px_rgba(15,23,42,0.25)] border border-white/10">{message}</div>;
}
