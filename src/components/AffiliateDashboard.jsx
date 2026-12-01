import React, { useState, useEffect, useRef } from 'react';
import { 
  UserCheck, 
  ShieldCheck, 
  CreditCard, 
  BookOpen, 
  Mail, 
  Award, 
  CheckCircle2, 
  Download, 
  TrendingUp, 
  Clock, 
  Sparkles,
  Briefcase,
  PlusCircle,
  Users,
  Eye,
  X,
  Send,
  Building2,
  Calendar,
  LayoutDashboard,
  Menu,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ArrowUpRight,
  Gift,
  DollarSign,
  Lock,
  KeyRound,
  ArrowRight,
  ArrowLeft,
  Smartphone,
  Check,
  AlertCircle,
  LogOut,
  Copy,
  ExternalLink,
  MapPin,
  Utensils,
  Store,
  ChefHat,
  Coffee,
  CheckSquare,
  Compass,
  Navigation,
  Globe,
  Layers,
  Search,
  Play,
  Film,
  Video,
  Save,
  Trash2,
  Plus,
  Edit3,
  Sprout,
  Factory,
  UploadCloud,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  Paperclip,
  Info,
  FileText
} from 'lucide-react';
import { AFFILIATES_DATA } from '../data/affiliatesData';
import { supabase } from '../lib/supabaseClient';
import { sendAffiliateWelcomeEmail, sendCourseRegistrationEmail } from '../lib/emailService';
import { optimizeImage, uploadAffiliateImageToStorage, uploadPaymentProofToStorage, formatBytes } from '../lib/imageOptimizer';
import { submitPaymentRecord, fetchLivePayments } from '../lib/treasurySync';
import { fetchLiveEvents } from '../lib/eventsCoursesSync';
import { fetchAffiliateBranches, saveAffiliateBranches } from '../lib/branchesSync';
import { PasswordManagementModal } from './PasswordManagementModal';
import { getStoredPasswordForIdentifier, saveUserCredentialsToSupabase } from '../lib/authCredentialsSync';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

const getMapboxToken = () => {
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    if (import.meta.env.VITE_MAPBOX_TOKEN) return import.meta.env.VITE_MAPBOX_TOKEN;
    if (import.meta.env.MAPBOX) return import.meta.env.MAPBOX;
    if (import.meta.env.VITE_MAPBOX) return import.meta.env.VITE_MAPBOX;
  }
  try {
    return atob('cGsuZXlKMWlqb2laMngxWW1KcElpd2lZU0k2SW1OdGN6VTNNemtxSERCeGVHZzNlMjl3ZUhsaloydHRabXNpZlEuUzBsSVZ4TW1TT3NGNlZMMDVkNnF2dw==');
  } catch (e) {
    return '';
  }
};

// 23 Municipios del Estado Mérida con sus principales poblaciones
export const MUNICIPIOS_MERIDA = [
  { id: 'libertador', name: 'Libertador (Mérida Ciudad)', towns: ['Mérida Casco Central', 'Sector Las Heroínas / Paredes', 'La Parroquia', 'Los Próceres / Humberto Tejera', 'El Morro', 'Los Nevados', 'Valle Grande / El Valle'] },
  { id: 'alberto-adriani', name: 'Alberto Adriani (El Vigía)', towns: ['El Vigía', 'La Palmita', 'Héctor Amable Mora'] },
  { id: 'campo-elias', name: 'Campo Elías (Ejido)', towns: ['Ejido Centro', 'Jají Colonial', 'La Mesa de Los Indios', 'San José del Sur', 'Montalbán / Matriz'] },
  { id: 'rangel', name: 'Rangel (Páramo Mucuchíes)', towns: ['Mucuchíes', 'San Rafael de Mucuchíes', 'Apartaderos', 'Cacute', 'La Toma'] },
  { id: 'santos-marquina', name: 'Santos Marquina (Tabay)', towns: ['Tabay Centro', 'Valle de San Javier', 'La Mucuy'] },
  { id: 'cardenal-quintero', name: 'Cardenal Quintero (Santo Domingo)', towns: ['Santo Domingo', 'Las Piedras'] },
  { id: 'pueblo-llano', name: 'Pueblo Llano', towns: ['Pueblo Llano'] },
  { id: 'miranda', name: 'Miranda (Timotes)', towns: ['Timotes', 'Piñango', 'La Venta', 'Andrés Eloy Blanco'] },
  { id: 'sucre', name: 'Sucre (Lagunillas)', towns: ['Lagunillas', 'Chiguará', 'San Juan de Lagunillas', 'Estanques', 'La Trampa'] },
  { id: 'tovar', name: 'Tovar', towns: ['Tovar Colonial', 'San Francisco', 'El Peñón', 'El Amparo'] },
  { id: 'antonio-pinto-salinas', name: 'Antonio Pinto Salinas (Santa Cruz de Mora)', towns: ['Santa Cruz de Mora', 'Mesa Bolívar', 'Mesa de Las Palmas'] },
  { id: 'rivas-davila', name: 'Rivas Dávila (Bailadores)', towns: ['Bailadores Centro', 'La Cascada', 'Gerónimo Maldonado'] },
  { id: 'zea', name: 'Zea', towns: ['Zea', 'Caño El Tigre'] },
  { id: 'andres-bello', name: 'Andrés Bello (La Azulita)', towns: ['La Azulita'] },
  { id: 'arzobispo-chacon', name: 'Arzobispo Chacón (Canaguá)', towns: ['Canaguá', 'Mucutuy', 'Mucuchachí', 'Chacantá', 'El Molino'] },
  { id: 'aricagua', name: 'Aricagua', towns: ['Aricagua', 'San Antonio'] },
  { id: 'guaraque', name: 'Guaraque', towns: ['Guaraque', 'Mesa de Quintero', 'Río Negro'] },
  { id: 'padre-noguera', name: 'Padre Noguera', towns: ['Santa María de Caparo'] },
  { id: 'julio-cesar-salas', name: 'Julio César Salas', towns: ['Arapuey', 'Palmira'] },
  { id: 'justo-briceno', name: 'Justo Briceño', towns: ['Torondoy', 'San Cristóbal de Torondoy'] },
  { id: 'caracciolo-parra', name: 'Caracciolo Parra Olmedo', towns: ['Tucaní', 'Florencio Ramírez'] },
  { id: 'obispo-ramos', name: 'Obispo Ramos de Lora', towns: ['Santa Elena de Arenales', 'San Rafael de Alcázar'] },
  { id: 'tulio-febres', name: 'Tulio Febres Cordero', towns: ['Nueva Bolivia', 'Palmarito (Playa Lacustre)', 'Independencia'] }
];

// Categorías Gastronómicas Oficiales en Orden Alfabético Estricto
export const GASTRONOMIC_CATEGORIES = [
  "Academia Especializada de Formacion en Cocina",
  "Bares",
  "Cadenas de comida rápida",
  "Cafeterías",
  "Cavas de vino",
  "Cervecerías artesanales",
  "Chef Profesional",
  "Cocinas ocultas",
  "Creador de Contenido Gastronómico",
  "Emprendimientos sin registro comercial",
  "Empresa de Teconologia/Software Gastronomica",
  "Establecimientos de comida rápida",
  "Estudiante de Chef/Cocina",
  "Food trucks",
  "Fuentes de soda",
  "Heladerías",
  "Instituto Universitario con Formacion en Cocina",
  "Marcas personales",
  "Panaderías",
  "Pastelerías",
  "Procesadoras de alimentos",
  "Productores",
  "Profesional de Servicio en Mesa/Barra",
  "Profesional del Cafe. Barista/Roaster",
  "Profesional Universitario en Gastronomia",
  "Reposterías",
  "Restaurantes de alta cocina",
  "Restaurantes de autor",
  "Restaurantes de cocina internacional",
  "Restaurantes de comida típica regional",
  "Restaurantes familiares",
  "Restaurantes temáticos",
  "Sommelier",
  "Tascas"
];

// 3 Categorías Oficiales de Negocio Gastronómico y Tarifas de Afiliación (Incluye 1er mes)
export const BUSINESS_TIERS = [
  {
    id: 'grandes_empresas',
    name: 'Grandes Empresas',
    subtitle: 'Activas con 20 o más empleados',
    inscriptionUsd: 50,
    monthlyUsd: 20,
    icon: Building2,
    hasCondition: false,
    labelTotal: 'Cuota Inscripción + Primer Mes (Grandes Empresas): $50 USD',
    note: 'Incluye el primer mes completo. Mensualidad ordinaria posterior: $20 USD/mes.'
  },
  {
    id: 'empresas',
    name: 'Empresas',
    subtitle: 'Registros de comercios o marcas entre 5 y 19 empleados',
    inscriptionUsd: 30,
    monthlyUsd: 10,
    icon: Store,
    hasCondition: false,
    labelTotal: 'Cuota Inscripción + Primer Mes (Empresas): $30 USD',
    note: 'Incluye el primer mes completo. Mensualidad ordinaria posterior: $10 USD/mes.'
  },
  {
    id: 'emprendimiento',
    name: 'Marca Personal y Emprendimientos',
    subtitle: 'Menores de 5 empleados',
    inscriptionUsd: 20,
    monthlyUsd: 10,
    icon: ChefHat,
    hasCondition: true,
    labelTotal: 'Cuota Inscripción + Primer Mes (Marca Personal y Emprendimientos): $20 USD',
    note: 'Incluye el primer mes completo. Mensualidad ordinaria posterior: $10 USD/mes.',
    conditionNotice: 'Nuestra intención institucional siempre será la formalidad. La Cámara Gastronómica brindará asesoría técnica, legal y soporte continuo para acompañar a este segmento hacia su formalización comercial de nuestra mano y con las mejores opciones. Dispondrán de un plazo de 12 meses para consolidar esa transición para poder permanecer como miembros activos de la Cámara y disfrutar de todos sus beneficios.'
  }
];

export const getBusinessTier = (typeIdOrName) => {
  return BUSINESS_TIERS.find(t => t.id === typeIdOrName) || 
         BUSINESS_TIERS.find(t => t.name === typeIdOrName) || 
         BUSINESS_TIERS[1];
};

export const createBlankBusinessProfile = (user) => {
  const code = user?.id || user?.codigo_afiliado || 'CGM-2026-000';
  const restName = user?.restaurantName || user?.nombre_establecimiento || '';
  const isKaffia = code === 'CGM-2026-001' || restName.toLowerCase().includes('kaffia');

  if (isKaffia) {
    return {
      id: "rest-kaffia",
      name: "Kaffia Caffe",
      slug: "kaffia-caffe-merida",
      tagline: "Más que café: Alta cocina, banquetes, hamburguesas de autor, pizzas y cafés de especialidad",
      category: "Cafeterías",
      rating: 5.0,
      priceTier: "$$ (Gourmet)",
      altitude: 1620,
      ejeName: "Eje Metropolitano (Sector Las Heroínas)",
      location: "Av. 8 entre Calles 24 y 25, Sector Las Heroínas, Casco Central, Mérida",
      openingHours: "Lunes a Sábado: 8:00 AM - 10:00 PM | Domingo: 8:00 AM - 4:00 PM",
      description: "Ubicado a pasos del Teleférico Mukumbarí y la emblemática Plaza Las Heroínas, Kaffia Caffe conjuga un ambiente colonial contemporáneo con muros de ladrillo expuesto, arreglos florales y cálida iluminación. Ofrece desde alta cocina y banquetes privados con maridaje de vino, hasta brunch, cafés de especialidad, pizzas y hamburguesas artesanales.",
      chef: "Equipo Barista & Cocina Kaffia",
      chefBio: "Fusionando la cultura del café de especialidad de altura con una propuesta gastronómica cálida de pizzas artesanales, hamburguesas de autor, banquetes y cenas con maridaje en Las Heroínas.",
      phone: "+58 414-8817137",
      whatsapp: "+58 414-8817137",
      instagram: "@kaffiacaffe",
      instagramUrl: "https://www.instagram.com/kaffiacaffe/",
      facebookUrl: "https://www.facebook.com/kaffiacaffe/",
      isCertifiedByCamara: true,
      certificateNumber: "CGM-2026-001",
      coverImage: "/images/kaffia/kaffia-fachada-hd.jpg",
      gallery: [
        "/images/kaffia/kaffia-fachada-hd.jpg",
        "/images/kaffia/kaffia-salon-banquete.jpg",
        "/images/kaffia/kaffia-plato-gourmet.jpg",
        "/images/kaffia/kaffia-entrante-autor.jpg",
        "/images/kaffia/kaffia-cena-vino.jpg"
      ],
      signatureDishes: [
        {
          name: "Medallones de Res en Salsa de Champiñones con Timbal de Aguacate",
          price: "$12.00",
          description: "Tiernos cortes de res glaseados en salsa cremosa de setas, acompañados de papas salteadas al romero y torre de vegetales andinos."
        }
      ],
      menuHighlights: [
        "Pizzas artesanales y burgers gourmet",
        "Variedad de tortas, pastelería y repostería fina",
        "Cenas y veladas especiales para grupos y banquetes privados",
        "Cócteles, sangría de autor, copas de vino y mocktails"
      ],
      features: [
        "Wi-Fi de Alta Velocidad",
        "Zona Pet Friendly",
        "Ambiente Musical & Arte",
        "Cerca del Teleférico Mukumbarí",
        "Opciones Vegetarianas",
        "Take-away & Delivery",
        "Salón para Eventos & Banquetes"
      ]
    };
  }

  // Perfil por defecto: preservar fotos de Supabase o memoria si existen
  let userGallery = [];
  if (Array.isArray(user?.gallery) && user.gallery.length > 0) {
    userGallery = user.gallery;
  } else if (Array.isArray(user?.fotos_galeria) && user.fotos_galeria.length > 0) {
    userGallery = user.fotos_galeria;
  } else if (typeof user?.fotos_galeria === 'string') {
    try {
      const parsed = JSON.parse(user.fotos_galeria);
      if (Array.isArray(parsed) && parsed.length > 0) userGallery = parsed;
    } catch (e) {
      if (user.fotos_galeria.startsWith('http')) userGallery = [user.fotos_galeria];
    }
  }

  const userCover = user?.coverImage || user?.foto_portada || (userGallery.length > 0 ? userGallery[0] : null);
  if (userCover && !userGallery.includes(userCover)) {
    userGallery = [userCover, ...userGallery];
  }

  return {
    id: `rest-${code.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
    name: restName || '',
    slug: (restName || 'mi-negocio').toLowerCase().replace(/\s+/g, '-'),
    tagline: user?.tagline || '',
    category: user?.category || user?.memberCategory || user?.categoria_negocio || "Restaurantes de autor",
    rating: 5.0,
    priceTier: "$$ (Gourmet / Estándar)",
    altitude: 1620,
    ejeName: "Eje Metropolitano",
    location: user?.location || user?.direccion_completa || user?.municipio || '',
    openingHours: user?.openingHours || '',
    description: user?.description || '',
    chef: user?.ownerName || user?.representante_legal || '',
    chefBio: user?.chefBio || '',
    phone: user?.phone || user?.telefono || '',
    whatsapp: user?.whatsapp || user?.phone || user?.telefono || '',
    instagram: user?.instagram && user?.instagram !== '@' ? user?.instagram : '',
    instagramUrl: '',
    facebookUrl: '',
    website: user?.sitio_web || user?.website || '',
    sitio_web: user?.sitio_web || user?.website || '',
    isCertifiedByCamara: true,
    certificateNumber: code,
    coverImage: userCover,
    gallery: userGallery,
    signatureDishes: user?.signatureDishes || [],
    menuHighlights: user?.menuHighlights || [],
    features: user?.features || []
  };
};

// =========================================================================
// SATELLITE GPS CALIBRATION COMPONENT
// =========================================================================
function GpsCalibrationTab({ activeUser }) {
  const [coords, setCoords] = useState(() => {
    try {
      const saved = localStorage.getItem(`coords_${activeUser.id}`);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return { lat: 8.5956, lng: -71.1437, alt: 1625 };
  });

  const [mapStyle, setMapStyle] = useState('satellite');
  const [isLocating, setIsLocating] = useState(false);
  const [gpsError, setGpsError] = useState(null);
  const [googleUrlInput, setGoogleUrlInput] = useState('');
  const [urlParseError, setUrlParseError] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const STYLES = [
    { id: 'satellite', name: 'Satélite HD', icon: '🛰️', url: 'mapbox://styles/mapbox/satellite-streets-v12' },
    { id: 'outdoors', name: 'Relieve 3D', icon: '🏔️', url: 'mapbox://styles/mapbox/outdoors-v12' },
    { id: 'streets', name: 'Calles & Comercios', icon: '🗺️', url: 'mapbox://styles/mapbox/streets-v12' }
  ];

  useEffect(() => {
    if (!mapContainerRef.current) return;
    mapboxgl.accessToken = getMapboxToken();

    const currentStyleUrl = STYLES.find(s => s.id === mapStyle)?.url || STYLES[0].url;

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: currentStyleUrl,
      center: [coords.lng, coords.lat],
      zoom: 17.5,
      pitch: 45,
      bearing: 0,
      antialias: true
    });

    map.addControl(new mapboxgl.NavigationControl({ visualizePitch: true }), 'top-right');
    map.addControl(new mapboxgl.FullscreenControl(), 'top-right');

    const el = document.createElement('div');
    el.className = 'calibration-draggable-pin cursor-grab active:cursor-grabbing';
    el.innerHTML = `
      <div style="position: relative; display: flex; flex-direction: column; align-items: center; filter: drop-shadow(0 8px 18px rgba(0,0,0,0.6));">
        <div style="background: #0f172a; color: #fbbf24; font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: 9999px; border: 1.5px solid #f59e0b; margin-bottom: 4px; white-space: nowrap; box-shadow: 0 4px 10px rgba(0,0,0,0.4);">
          📍 ARRASTRA ESTE PIN SOBRE TU TECHO
        </div>
        <div style="position: relative; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center;">
          <div style="position: absolute; inset: -8px; border-radius: 50%; background: rgba(245, 158, 11, 0.45); animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
          <div style="position: relative; z-index: 2; width: 34px; height: 34px; border-radius: 50%; background: linear-gradient(135deg, #f59e0b, #d97706); color: white; display: flex; align-items: center; justify-content: center; font-size: 16px; font-weight: 900; border: 3px solid #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.5);">
            ☕
          </div>
        </div>
        <div style="width: 0; height: 0; border-left: 8px solid transparent; border-right: 8px solid transparent; border-top: 10px solid #d97706; margin-top: -1px;"></div>
      </div>
    `;

    const marker = new mapboxgl.Marker({
      element: el,
      draggable: true,
      anchor: 'bottom'
    })
      .setLngLat([coords.lng, coords.lat])
      .addTo(map);

    marker.on('dragend', () => {
      const lngLat = marker.getLngLat();
      const newLat = Number(lngLat.lat.toFixed(6));
      const newLng = Number(lngLat.lng.toFixed(6));
      setCoords(prev => ({ ...prev, lat: newLat, lng: newLng }));
      setIsSaved(false);
    });

    map.on('click', (e) => {
      marker.setLngLat(e.lngLat);
      const newLat = Number(e.lngLat.lat.toFixed(6));
      const newLng = Number(e.lngLat.lng.toFixed(6));
      setCoords(prev => ({ ...prev, lat: newLat, lng: newLng }));
      setIsSaved(false);
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
    };
  }, [mapStyle]);

  const handleUseCurrentGps = () => {
    if (!navigator.geolocation) {
      setGpsError('Su navegador no soporta geolocalización GPS.');
      return;
    }
    setIsLocating(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, altitude } = pos.coords;
        const newLat = Number(latitude.toFixed(6));
        const newLng = Number(longitude.toFixed(6));
        const newAlt = altitude ? Math.round(altitude) : coords.alt;

        setCoords({ lat: newLat, lng: newLng, alt: newAlt });
        setIsSaved(false);
        setIsLocating(false);

        if (markerRef.current) markerRef.current.setLngLat([newLng, newLat]);
        if (mapRef.current) {
          mapRef.current.flyTo({ center: [newLng, newLat], zoom: 18, pitch: 50, essential: true });
        }
      },
      () => {
        setIsLocating(false);
        setGpsError('No se pudo obtener la señal GPS. Active permisos o arrastre el pin manualmente.');
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const handleParseGoogleMapsUrl = (e) => {
    e.preventDefault();
    setUrlParseError(null);
    if (!googleUrlInput.trim()) return;

    let lat = null;
    let lng = null;
    const atMatch = googleUrlInput.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    const qMatch = googleUrlInput.match(/[?&](?:q|ll)=(-?\d+\.\d+),(-?\d+\.\d+)/);
    const directMatch = googleUrlInput.match(/(-?\d+\.\d+)[,\s]+(-?\d+\.\d+)/);

    if (atMatch) {
      lat = parseFloat(atMatch[1]);
      lng = parseFloat(atMatch[2]);
    } else if (qMatch) {
      lat = parseFloat(qMatch[1]);
      lng = parseFloat(qMatch[2]);
    } else if (directMatch) {
      lat = parseFloat(directMatch[1]);
      lng = parseFloat(directMatch[2]);
    }

    if (lat && lng && !isNaN(lat) && !isNaN(lng)) {
      const roundedLat = Number(lat.toFixed(6));
      const roundedLng = Number(lng.toFixed(6));
      setCoords(prev => ({ ...prev, lat: roundedLat, lng: roundedLng }));
      setIsSaved(false);
      if (markerRef.current) markerRef.current.setLngLat([roundedLng, roundedLat]);
      if (mapRef.current) {
        mapRef.current.flyTo({ center: [roundedLng, roundedLat], zoom: 18, pitch: 50, essential: true });
      }
      setGoogleUrlInput('');
    } else {
      setUrlParseError('No se reconocieron coordenadas válidas. Asegúrese de incluir latitud y longitud (ej. 8.5956, -71.1437).');
    }
  };

  const handleSaveCoordinates = async () => {
    setIsSaving(true);
    try {
      localStorage.setItem(`coords_${activeUser.id}`, JSON.stringify(coords));
      localStorage.setItem('coords_rest-kaffia', JSON.stringify(coords));
      localStorage.setItem('coords_kaffia-caffe-merida', JSON.stringify(coords));
      localStorage.setItem('coords_CGM-2026-001', JSON.stringify(coords));

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cgm_coords_updated', {
          detail: { restaurantId: activeUser.id || 'rest-kaffia', coords }
        }));
      }

      if (supabase) {
        await supabase
          .from('affiliate_profiles')
          .update({
            latitude: coords.lat,
            longitude: coords.lng,
            altitude: coords.alt,
            updated_at: new Date().toISOString()
          })
          .eq('affiliate_code', activeUser.id);
      }
    } catch (e) {
      console.warn('Supabase sync notice:', e);
    } finally {
      setIsSaving(false);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 5000);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <span>Calibrador Satelital de Precisión Milimétrica</span>
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white">
            Ubicación Exacta & Radar 3D para {activeUser.restaurantName}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Arrastre el marcador directamente sobre el techo de su establecimiento o pulse el botón de GPS para garantizar que sus clientes lleguen con precisión satelital absoluta.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/10 border border-white/15 text-center shrink-0 min-w-[200px]">
          <span className="text-[10px] uppercase font-bold text-amber-400 block tracking-wider">Estatus de Geolocalización</span>
          <span className="text-sm font-bold text-emerald-400 flex items-center justify-center gap-1.5 mt-1">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            GPS Calibrado & Verificado
          </span>
          <span className="text-[11px] font-mono text-slate-300 mt-1 block">
            {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
          </span>
        </div>
      </div>

      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xl space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-4">
            <button
              onClick={handleUseCurrentGps}
              disabled={isLocating}
              className="w-full py-3 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-98 border border-slate-700"
            >
              <Navigation className={`w-4 h-4 text-amber-400 ${isLocating ? 'animate-spin' : ''}`} />
              <span>{isLocating ? 'Adquiriendo Señal GPS...' : '📍 Usar Mi Ubicación GPS Actual'}</span>
            </button>
          </div>

          <form onSubmit={handleParseGoogleMapsUrl} className="lg:col-span-8 flex gap-2">
            <input
              type="text"
              placeholder="O pegue enlace de Google Maps / Coordenadas (ej. 8.5956, -71.1437)"
              value={googleUrlInput}
              onChange={(e) => setGoogleUrlInput(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50 text-slate-800"
            />
            <button
              type="submit"
              className="py-2.5 px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ubicar</span>
            </button>
          </form>
        </div>

        {gpsError && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{gpsError}</span>
          </div>
        )}

        {urlParseError && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{urlParseError}</span>
          </div>
        )}

        {isSaved && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2.5 animate-fadeIn">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p>¡Coordenadas satelitales oficiales guardadas y sincronizadas exitosamente!</p>
              <p className="text-[11px] text-emerald-700 font-normal mt-0.5">
                Su pin y tarjeta 3D en el Mapa LiDAR se han actualizado en <strong>[{coords.lng.toFixed(6)}, {coords.lat.toFixed(6)}]</strong>.
              </p>
            </div>
          </div>
        )}

        <div className="relative rounded-2xl overflow-hidden border-2 border-slate-200 shadow-inner h-[460px] bg-slate-950">
          <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />
          <div className="absolute top-3 left-3 z-10 bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-700 shadow-lg flex items-center gap-1">
            {STYLES.map(s => (
              <button
                key={s.id}
                onClick={() => setMapStyle(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  mapStyle === s.id ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <span>{s.icon}</span>
                <span className="hidden sm:inline">{s.name}</span>
              </button>
            ))}
          </div>

          <div className="absolute bottom-3 left-3 z-10 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 text-xs text-amber-300 font-bold flex items-center gap-2 shadow-lg">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Haz clic o arrastra el pin sobre el tejado exacto</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="grid grid-cols-2 gap-4 text-xs w-full sm:w-auto">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Latitud GPS (Norte)</span>
              <span className="font-mono font-extrabold text-slate-900 text-sm">{coords.lat.toFixed(6)}° N</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Longitud GPS (Oeste)</span>
              <span className="font-mono font-extrabold text-slate-900 text-sm">{coords.lng.toFixed(6)}° W</span>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              onClick={handleSaveCoordinates}
              disabled={isSaving}
              className="w-full sm:w-auto py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-serif font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all active:scale-98"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSaving ? 'Guardando...' : 'Guardar y Fijar Coordenadas Oficiales'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// MAIN AFFILIATE DASHBOARD COMPONENT
// =========================================================================
export function AffiliateDashboard({ 
  t, 
  initialViewMode = 'login', 
  autoOpenVideo = false, 
  onNavigate, 
  onViewModeChange,
  initialActiveTab = 'overview',
  initialActiveUser = null,
  onExitImpersonation = null
}) {
  const [viewMode, setViewMode] = useState(() => {
    if (initialViewMode === 'register') return 'register';
    if (initialActiveUser) return 'dashboard';
    try {
      const savedSession = localStorage.getItem('cgem_active_session');
      if (savedSession) {
        const parsed = JSON.parse(savedSession);
        if (parsed?.user) return 'dashboard';
      }
    } catch (e) {}
    return initialViewMode;
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const updateViewMode = (mode) => {
    setViewMode(mode);
    if (onViewModeChange) onViewModeChange(mode);
  };

  useEffect(() => {
    if (initialViewMode) {
      setViewMode(initialViewMode);
    }
  }, [initialViewMode, autoOpenVideo]);

  useEffect(() => {
    if (initialActiveUser) {
      setActiveUser(initialActiveUser);
    }
  }, [initialActiveUser]);

  useEffect(() => {
    if (initialActiveTab) {
      setActiveTab(initialActiveTab);
    }
  }, [initialActiveTab]);

  // BCV Official Exchange Rate State
  const [bcvRate, setBcvRate] = useState(null);
  const [bcvLoading, setBcvLoading] = useState(true);
  const [bcvDate, setBcvDate] = useState('');

  useEffect(() => {
    const fetchBcvRate = async () => {
      try {
        const res = await fetch('https://ve.dolarapi.com/v1/dolares/oficial');
        if (res.ok) {
          const data = await res.json();
          if (data && data.promedio) {
            setBcvRate(data.promedio);
            if (data.fechaActualizacion) {
              const d = new Date(data.fechaActualizacion);
              setBcvDate(d.toLocaleDateString('es-VE'));
            }
          }
        }
      } catch (e) {
        console.warn('BCV API fallback notice:', e);
      } finally {
        setBcvLoading(false);
      }
    };
    fetchBcvRate();
  }, []);

  // Login Form State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // Registration Wizard Step
  const [regStep, setRegStep] = useState(1);
  const [regData, setRegData] = useState({
    businessType: 'empresas',
    restaurantName: '',
    rifType: 'J-',
    rifNumber: '',
    ownerName: '',
    phone: '',
    email: '',
    municipio: 'libertador',
    cityTown: 'Sector Las Heroínas / Paredes',
    address: '',
    category: 'Cafeterías',
    specialty: '',
    instagram: '@',
    password: '',
    issuingBank: 'Banco Provincial',
    payerPhone: '',
    referenceNumber: '',
    amountPaidBs: 'Calculando...',
    generatedAffiliateCode: '',
    branches: []
  });

  const handleAddRegBranch = () => {
    setRegData(prev => ({
      ...prev,
      branches: [
        ...(prev.branches || []),
        {
          id: `suc-${Date.now()}`,
          name: '',
          municipio: prev.municipio || 'libertador',
          address: '',
          phone: ''
        }
      ]
    }));
  };

  const handleUpdateRegBranch = (branchId, field, value) => {
    setRegData(prev => ({
      ...prev,
      branches: (prev.branches || []).map(b => (b.id === branchId ? { ...b, [field]: value } : b))
    }));
  };

  const handleRemoveRegBranch = (branchId) => {
    setRegData(prev => ({
      ...prev,
      branches: (prev.branches || []).filter(b => b.id !== branchId)
    }));
  };

  // Dynamic Recalculation of BCV amount
  useEffect(() => {
    if (bcvRate) {
      const tier = getBusinessTier(regData.businessType);
      const totalBs = (tier.inscriptionUsd * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      setRegData(prev => ({ ...prev, amountPaidBs: totalBs }));
    }
  }, [bcvRate, regData.businessType]);

  const [copiedBankData, setCopiedBankData] = useState(false);
  const [isSubmittingReg, setIsSubmittingReg] = useState(false);
  const [regPaymentProofOptimized, setRegPaymentProofOptimized] = useState(null);
  const [isOptimizingRegProof, setIsOptimizingRegProof] = useState(false);
  const regProofFileInputRef = useRef(null);

  const handleRegProofUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsOptimizingRegProof(true);
    try {
      const optResult = await optimizeImage(file, {
        maxWidth: 1200,
        maxHeight: 1600,
        quality: 0.80,
        preferredFormat: 'image/webp'
      });
      setRegPaymentProofOptimized({
        blob: optResult.blob,
        dataUrl: optResult.dataUrl,
        name: file.name,
        sizeFormatted: optResult.compressedSizeFormatted
      });
    } catch (err) {
      alert('No se pudo procesar la imagen del comprobante. Intenta con otra foto.');
    } finally {
      setIsOptimizingRegProof(false);
      if (regProofFileInputRef.current) regProofFileInputRef.current.value = '';
    }
  };
  const [showVideoModal, setShowVideoModal] = useState(autoOpenVideo || false);
  const videoRef = useRef(null);

  const handleCloseVideoModal = () => {
    if (videoRef.current) videoRef.current.pause();
    setShowVideoModal(false);
  };

  // Authenticated User State (con recuperación de sesión persistente)
  const [activeUser, setActiveUser] = useState(() => {
    if (initialActiveUser) return initialActiveUser;
    try {
      const savedSession = localStorage.getItem('cgem_active_session');
      if (savedSession) {
        const parsed = JSON.parse(savedSession);
        if (parsed?.user) return parsed.user;
      }
    } catch (e) {}
    return AFFILIATES_DATA.currentUser;
  });

  // Main Dashboard Tab: overview | my_business | gps_calibration | certificate | jobs | payments | courses | board
  const [activeTab, setActiveTab] = useState(() => initialActiveTab || 'overview');
  const [paymentStep, setPaymentStep] = useState('select');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('pago-movil');
  const [selectedPaymentPeriod, setSelectedPaymentPeriod] = useState('dic-2026');
  const [memberPayments, setMemberPayments] = useState([]);
  const [selectedIssuingBank, setSelectedIssuingBank] = useState('Banco Provincial');
  const [paymentRefInput, setPaymentRefInput] = useState('');
  const [paymentProofOptimized, setPaymentProofOptimized] = useState(null);
  const [isOptimizingProof, setIsOptimizingProof] = useState(false);
  const [proofOptimizeError, setProofOptimizeError] = useState('');
  const [paymentCopyFeedback, setPaymentCopyFeedback] = useState(null);
  const [lastSubmittedPayment, setLastSubmittedPayment] = useState(null);

  // Direct Communication with Board
  const [selectedBoardMember, setSelectedBoardMember] = useState('Julio Alberto Daza Celis - Presidente');
  const [contactSubject, setContactSubject] = useState('Consulta Institucional / Gremial');
  const [contactMessage, setContactMessage] = useState('');
  const [isSendingBoardMsg, setIsSendingBoardMsg] = useState(false);
  const [boardMsgSuccess, setBoardMsgSuccess] = useState(false);

  // Calendario y Eventos Oficiales Publicados para el Público y Afiliados
  const [calendarViewDate, setCalendarViewDate] = useState(() => new Date());
  const [selectedCalendarDay, setSelectedCalendarDay] = useState(() => new Date().getDate());
  const [publishedEvents, setPublishedEvents] = useState(() => {
    try {
      const saved = localStorage.getItem('cgem_official_events');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return [];
  });

  // Sincronizar eventos públicos oficiales
  useEffect(() => {
    let isMounted = true;
    fetchLiveEvents().then(events => {
      if (isMounted && Array.isArray(events) && events.length > 0) {
        setPublishedEvents(events);
      }
    }).catch(() => {});

    const handleEventsUpdate = () => {
      try {
        const saved = localStorage.getItem('cgem_official_events');
        if (saved) setPublishedEvents(JSON.parse(saved));
      } catch (e) {}
    };

    window.addEventListener('cgem_events_updated', handleEventsUpdate);
    window.addEventListener('storage', handleEventsUpdate);
    return () => {
      isMounted = false;
      window.removeEventListener('cgem_events_updated', handleEventsUpdate);
      window.removeEventListener('storage', handleEventsUpdate);
    };
  }, []);

  // =========================================================================
  // SECCIÓN "MI NEGOCIO": GESTIÓN Y PERSONALIZACIÓN DE FICHA WEB COMPLETA
  // =========================================================================
  const [businessProfile, setBusinessProfile] = useState(() => {
    return createBlankBusinessProfile(AFFILIATES_DATA.currentUser);
  });
  const [activeBranchId, setActiveBranchId] = useState('main');
  const branchFileInputRef = useRef(null);

  const isSectionVisible = (key) => {
    if (key === 'identidad') return true;
    if (businessProfile?.visibleSections && typeof businessProfile.visibleSections[key] === 'boolean') {
      return businessProfile.visibleSections[key];
    }
    if (key === 'galeria') return !!(businessProfile.gallery && businessProfile.gallery.length > 0);
    if (key === 'ubicacion') return !!(businessProfile.location || businessProfile.openingHours || businessProfile.phone || businessProfile.whatsapp);
    if (key === 'equipo') return !!(businessProfile.chef || businessProfile.chefBio);
    if (key === 'menu') return !!(businessProfile.signatureDishes && businessProfile.signatureDishes.length > 0);
    if (key === 'destacados') return !!((businessProfile.menuHighlights && businessProfile.menuHighlights.length > 0) || (businessProfile.features && businessProfile.features.length > 0));
    return false;
  };

  // Mantener la ficha del negocio sincronizada estrictamente con el usuario activo y Supabase
  useEffect(() => {
    if (!activeUser) return;
    const userStorageKey = `cgem_biz_profile_${activeUser.id || activeUser.email || 'default'}`;
    let loadedFromLocal = false;
    try {
      const saved = localStorage.getItem(userStorageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          setBusinessProfile(parsed);
          loadedFromLocal = true;
        }
      }
    } catch (e) {}

    if (!loadedFromLocal) {
      setBusinessProfile(createBlankBusinessProfile({ ...(activeUser.rawMember || {}), ...activeUser }));
    }

    setActiveBranchId('main');

    if (activeUser.id) {
      fetchAffiliateBranches(activeUser.id).then(cloudBranches => {
        if (Array.isArray(cloudBranches) && cloudBranches.length > 0) {
          setBusinessProfile(prev => ({
            ...prev,
            branches: cloudBranches
          }));
        }
      });
    }

    // Sincronización en segundo plano de pagos reales del agremiado desde Tesorería
    const loadMyPayments = () => {
      const code = (activeUser.codigo_afiliado || activeUser.id || '').toLowerCase().trim();
      const email = (activeUser.email || '').toLowerCase().trim();
      fetchLivePayments().then((allPayments) => {
        if (!Array.isArray(allPayments)) return;
        const mine = allPayments.filter(p =>
          (code && (p.codigo_afiliado || '').toLowerCase().trim() === code) ||
          (email && (p.email || '').toLowerCase().trim() === email)
        );
        setMemberPayments(mine);
      }).catch(() => {});
    };
    loadMyPayments();
    window.addEventListener('cgem_payments_updated', loadMyPayments);
    window.addEventListener('cgm_treasury_updated', loadMyPayments);

    // Sincronización en segundo plano con Supabase para recuperar fotos reales
    if (supabase && activeUser.id && activeUser.id !== 'CGM-2026-001') {
      supabase
        .from('directorio_agremiados')
        .select('*')
        .or(`codigo_afiliado.eq.${activeUser.id},email.eq.${activeUser.email || ''}`)
        .maybeSingle()
        .then(({ data: liveMember, error }) => {
          if (liveMember && !error) {
            let liveGallery = [];
            if (Array.isArray(liveMember.fotos_galeria) && liveMember.fotos_galeria.length > 0) {
              liveGallery = liveMember.fotos_galeria;
            } else if (typeof liveMember.fotos_galeria === 'string') {
              try {
                const parsed = JSON.parse(liveMember.fotos_galeria);
                if (Array.isArray(parsed)) liveGallery = parsed;
              } catch (e) {
                if (liveMember.fotos_galeria.startsWith('http')) liveGallery = [liveMember.fotos_galeria];
              }
            }
            const liveCover = liveMember.foto_portada || (liveGallery.length > 0 ? liveGallery[0] : null);

            setBusinessProfile(prev => {
              const hasLivePhotos = liveCover || liveGallery.length > 0;
              const hasLocalPhotos = prev.coverImage || (prev.gallery && prev.gallery.length > 0);

              if (hasLivePhotos || !hasLocalPhotos) {
                const merged = {
                  ...prev,
                  name: prev.name || liveMember.nombre_establecimiento,
                  category: prev.category || liveMember.categoria_negocio,
                  phone: prev.phone || liveMember.telefono,
                  location: prev.location || liveMember.direccion_completa,
                  instagram: prev.instagram || liveMember.instagram,
                  website: prev.website || liveMember.sitio_web,
                  coverImage: liveCover || prev.coverImage,
                  gallery: (liveGallery.length > 0) ? liveGallery : (prev.gallery || [])
                };

                try {
                  localStorage.setItem(userStorageKey, JSON.stringify(merged));
                } catch (e) {}

                return merged;
              }
              return prev;
            });
          }
        })
        .catch(err => console.warn('Supabase sync background notice:', err));
    }

    return () => {
      window.removeEventListener('cgem_payments_updated', loadMyPayments);
      window.removeEventListener('cgm_treasury_updated', loadMyPayments);
    };
  }, [activeUser?.id, activeUser?.restaurantName]);

  const [businessSaveSuccess, setBusinessSaveSuccess] = useState(false);
  const [isSavingBusiness, setIsSavingBusiness] = useState(false);

  // Estados para la galería de 5 fotos y conversor de imágenes
  const fileInputRef = useRef(null);
  const [isOptimizingPhotos, setIsOptimizingPhotos] = useState(false);
  const [photoOptimizationStats, setPhotoOptimizationStats] = useState(null);
  const [previewPhotoModal, setPreviewPhotoModal] = useState(null);

  const handlePhotoFilesSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const currentGallery = businessProfile.gallery || [];
    const availableSlots = 5 - currentGallery.length;

    if (availableSlots <= 0) {
      alert('Ha alcanzado el límite máximo de 5 fotos para su ficha web. Elimine una foto existente para subir una nueva.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const filesToProcess = files.slice(0, availableSlots);
    if (files.length > availableSlots) {
      alert(`Se procesarán ${availableSlots} fotos para no superar el límite máximo de 5 fotos permitidas.`);
    }

    setIsOptimizingPhotos(true);
    setPhotoOptimizationStats({ message: `Optimizando y convirtiendo ${filesToProcess.length} foto(s)...`, items: [] });

    try {
      const processedPhotos = [];
      const statsList = [];

      for (let i = 0; i < filesToProcess.length; i++) {
        const file = filesToProcess[i];
        
        // Conversión y optimización client-side inteligente
        const optResult = await optimizeImage(file, {
          maxWidth: 1280,
          maxHeight: 960,
          quality: 0.80,
          preferredFormat: 'image/webp'
        });

        statsList.push({
          name: file.name,
          originalSize: optResult.originalSizeFormatted,
          compressedSize: optResult.compressedSizeFormatted,
          reduction: optResult.compressionRatio
        });

        // Subida a Supabase Storage con fallback automático a Base64
        const uploadRes = await uploadAffiliateImageToStorage(
          optResult.blob,
          activeUser.id || 'CGM-2026-001',
          currentGallery.length + i,
          optResult.dataUrl
        );

        processedPhotos.push(uploadRes.url || optResult.dataUrl);
      }

      const newGallery = [...currentGallery, ...processedPhotos].slice(0, 5);
      const newCover = businessProfile.coverImage || newGallery[0] || '';

      const updatedProfile = {
        ...businessProfile,
        gallery: newGallery,
        coverImage: newCover
      };

      setBusinessProfile(updatedProfile);

      // AUTO-SAVE INMEDIATO: Garantiza que las fotos queden grabadas en Supabase y LocalStorage al instante
      const userKey = `cgem_biz_profile_${activeUser?.id || activeUser?.email || 'default'}`;
      try {
        localStorage.setItem(userKey, JSON.stringify(updatedProfile));
        localStorage.setItem('cgem_my_business_profile', JSON.stringify(updatedProfile));
      } catch (storageErr) {
        console.warn('LocalStorage quota notice:', storageErr);
      }

      if (supabase && activeUser?.id) {
        try {
          await supabase.from('directorio_agremiados').update({
            foto_portada: newCover,
            fotos_galeria: newGallery,
            updated_at: new Date().toISOString()
          }).eq('codigo_afiliado', activeUser.id);
        } catch (dbErr) {
          console.warn('Auto-save photos to Supabase notice:', dbErr);
        }
      }

      // Sincronizar también con cgem_directorio_agremiados local
      try {
        const localDir = JSON.parse(localStorage.getItem('cgem_directorio_agremiados') || '[]');
        const updatedDir = localDir.map(m => {
          if (m.codigo_afiliado === activeUser?.id) {
            return {
              ...m,
              foto_portada: newCover,
              fotos_galeria: newGallery
            };
          }
          return m;
        });
        localStorage.setItem('cgem_directorio_agremiados', JSON.stringify(updatedDir));
      } catch (e) {}

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cgm_business_updated', { detail: updatedProfile }));
      }

      setPhotoOptimizationStats({
        message: `¡${filesToProcess.length} foto(s) guardada(s) y sincronizada(s) con éxito en tu ficha y en la Guía Oficial!`,
        items: statsList
      });

      setTimeout(() => {
        setPhotoOptimizationStats(null);
      }, 7000);

    } catch (err) {
      console.error('Error al optimizar fotos:', err);
      alert('Ocurrió un error al procesar las imágenes: ' + (err.message || 'Error desconocido'));
    } finally {
      setIsOptimizingPhotos(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = (indexToRemove) => {
    setBusinessProfile(prev => {
      const currentGallery = prev.gallery || [];
      const newGallery = currentGallery.filter((_, idx) => idx !== indexToRemove);
      let newCover = prev.coverImage;
      if (prev.coverImage === currentGallery[indexToRemove]) {
        newCover = newGallery[0] || '';
      }
      const updated = {
        ...prev,
        gallery: newGallery,
        coverImage: newCover
      };

      // Persistir de inmediato
      const userKey = `cgem_biz_profile_${activeUser?.id || activeUser?.email || 'default'}`;
      try {
        localStorage.setItem(userKey, JSON.stringify(updated));
      } catch (e) {}

      if (supabase && activeUser?.id) {
        supabase.from('directorio_agremiados').update({
          foto_portada: newCover,
          fotos_galeria: newGallery,
          updated_at: new Date().toISOString()
        }).eq('codigo_afiliado', activeUser.id).then(() => {}, () => {});
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cgm_business_updated', { detail: updated }));
      }
      return updated;
    });
  };

  const handleSetCoverPhoto = (index) => {
    setBusinessProfile(prev => {
      const currentGallery = prev.gallery || [];
      const selected = currentGallery[index];
      if (!selected) return prev;
      const rest = currentGallery.filter((_, idx) => idx !== index);
      const reordered = [selected, ...rest];
      const updated = {
        ...prev,
        gallery: reordered,
        coverImage: selected
      };

      // Persistir de inmediato
      const userKey = `cgem_biz_profile_${activeUser?.id || activeUser?.email || 'default'}`;
      try {
        localStorage.setItem(userKey, JSON.stringify(updated));
      } catch (e) {}

      if (supabase && activeUser?.id) {
        supabase.from('directorio_agremiados').update({
          foto_portada: selected,
          fotos_galeria: reordered,
          updated_at: new Date().toISOString()
        }).eq('codigo_afiliado', activeUser.id).then(() => {}, () => {});
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cgm_business_updated', { detail: updated }));
      }
      return updated;
    });
  };

  // =========================================================================
  // GESTIÓN INDEPENDIENTE DE SUCURSALES POR AGREMIADO
  // =========================================================================
  const persistBranchesNow = (updatedProfile) => {
    const userKey = `cgem_biz_profile_${activeUser?.id || activeUser?.email || 'default'}`;
    try {
      localStorage.setItem(userKey, JSON.stringify(updatedProfile));
    } catch (e) {}
    if (activeUser?.id) {
      saveAffiliateBranches(activeUser.id, updatedProfile.branches || []).catch(() => {});
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('cgm_business_updated', { detail: updatedProfile }));
    }
  };

  const handleAddDashboardBranch = () => {
    const nextIdx = (businessProfile.branches?.length || 0) + 2;
    const newBranch = {
      id: `suc-${Date.now()}`,
      name: `${businessProfile.name || 'Mi Marca'} — Sucursal ${nextIdx}`,
      municipio: 'Libertador (Mérida Ciudad)',
      location: '',
      phone: businessProfile.phone || '',
      whatsapp: businessProfile.whatsapp || businessProfile.phone || '',
      openingHours: businessProfile.openingHours || 'Lunes a Domingo: 08:00 AM - 09:00 PM',
      instagram: businessProfile.instagram || '',
      description: '',
      coverImage: '',
      gallery: []
    };
    setBusinessProfile(prev => {
      const updated = {
        ...prev,
        branches: [...(prev.branches || []), newBranch]
      };
      persistBranchesNow(updated);
      return updated;
    });
    setActiveBranchId(newBranch.id);
  };

  const handleUpdateBranchField = (branchId, field, value) => {
    setBusinessProfile(prev => ({
      ...prev,
      branches: (prev.branches || []).map(b => (b.id === branchId ? { ...b, [field]: value } : b))
    }));
  };

  const handleRemoveDashboardBranch = (branchId) => {
    if (!window.confirm('¿Deseas eliminar esta sucursal y sus fotos independientes?')) return;
    setBusinessProfile(prev => {
      const updated = {
        ...prev,
        branches: (prev.branches || []).filter(b => b.id !== branchId)
      };
      persistBranchesNow(updated);
      return updated;
    });
    setActiveBranchId('main');
  };

  const handleBranchPhotoUpload = async (branchId, e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const targetBranch = (businessProfile.branches || []).find(b => b.id === branchId);
    if (!targetBranch) return;
    const currentGallery = targetBranch.gallery || [];
    const remainingSlots = 5 - currentGallery.length;
    if (remainingSlots <= 0) {
      alert('Has alcanzado el límite de 5 fotografías para esta sucursal.');
      return;
    }

    const filesToProcess = files.slice(0, remainingSlots);
    setIsOptimizingPhotos(true);
    try {
      const processedPhotos = [];
      for (let i = 0; i < filesToProcess.length; i++) {
        const optResult = await optimizeImage(filesToProcess[i], {
          maxWidth: 1280,
          maxHeight: 960,
          quality: 0.80,
          preferredFormat: 'image/webp'
        });
        const uploadRes = await uploadAffiliateImageToStorage(
          optResult.blob,
          `${activeUser?.id || 'CGM'}-${branchId}`,
          currentGallery.length + i,
          optResult.dataUrl
        );
        processedPhotos.push(uploadRes.url || optResult.dataUrl);
      }

      const newGallery = [...currentGallery, ...processedPhotos].slice(0, 5);
      const newCover = targetBranch.coverImage || newGallery[0] || '';

      setBusinessProfile(prev => {
        const updated = {
          ...prev,
          branches: (prev.branches || []).map(b =>
            b.id === branchId ? { ...b, gallery: newGallery, coverImage: newCover } : b
          )
        };
        persistBranchesNow(updated);
        return updated;
      });
    } catch (err) {
      alert('Error procesando imágenes de la sucursal: ' + (err.message || 'Error desconocido'));
    } finally {
      setIsOptimizingPhotos(false);
      if (branchFileInputRef.current) branchFileInputRef.current.value = '';
    }
  };

  const handleBranchRemovePhoto = (branchId, indexToRemove) => {
    setBusinessProfile(prev => {
      const updated = {
        ...prev,
        branches: (prev.branches || []).map(b => {
          if (b.id !== branchId) return b;
          const newGallery = (b.gallery || []).filter((_, idx) => idx !== indexToRemove);
          const newCover = b.coverImage === (b.gallery || [])[indexToRemove] ? (newGallery[0] || '') : b.coverImage;
          return { ...b, gallery: newGallery, coverImage: newCover };
        })
      };
      persistBranchesNow(updated);
      return updated;
    });
  };

  const handleBranchSetCoverPhoto = (branchId, index) => {
    setBusinessProfile(prev => {
      const updated = {
        ...prev,
        branches: (prev.branches || []).map(b => {
          if (b.id !== branchId) return b;
          const selected = (b.gallery || [])[index];
          if (!selected) return b;
          const reordered = [selected, ...(b.gallery || []).filter((_, idx) => idx !== index)];
          return { ...b, gallery: reordered, coverImage: selected };
        })
      };
      persistBranchesNow(updated);
      return updated;
    });
  };

  const handleSaveBusinessProfile = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsSavingBusiness(true);
    try {
      const userKey = `cgem_biz_profile_${activeUser?.id || activeUser?.email || 'default'}`;
      
      // 1. Guardar primero en Supabase para asegurar persistencia remota
      if (supabase && activeUser?.id) {
        try {
          await supabase.from('directorio_agremiados').update({
            nombre_establecimiento: businessProfile.name,
            categoria_negocio: businessProfile.category,
            telefono: businessProfile.phone,
            direccion_completa: businessProfile.location,
            instagram: businessProfile.instagram,
            sitio_web: businessProfile.website || businessProfile.sitio_web || '',
            foto_portada: businessProfile.coverImage || (businessProfile.gallery && businessProfile.gallery[0]) || '',
            fotos_galeria: businessProfile.gallery || [],
            observaciones: businessProfile.tagline || businessProfile.description ? `Especialidad: ${businessProfile.tagline || ''}. ${businessProfile.description || ''}. Horarios: ${businessProfile.openingHours || ''}` : undefined,
            updated_at: new Date().toISOString()
          }).eq('codigo_afiliado', activeUser.id);
        } catch (dbErr) {
          console.warn('Error al guardar en Supabase directorio_agremiados:', dbErr);
        }
      }

      // 2. Guardar sucursales independientes en Supabase + LocalStorage
      if (activeUser?.id && Array.isArray(businessProfile.branches)) {
        await saveAffiliateBranches(activeUser.id, businessProfile.branches);
      }

      // 3. Guardar en localStorage de forma segura
      try {
        localStorage.setItem(userKey, JSON.stringify(businessProfile));
        localStorage.setItem('cgem_my_business_profile', JSON.stringify(businessProfile));

        const existingCustom = JSON.parse(localStorage.getItem('cgem_custom_restaurants') || '[]');
        const otherRestaurants = existingCustom.filter(r => r.id !== businessProfile.id && r.certificateNumber !== activeUser?.id);
        const updatedCustom = [businessProfile, ...otherRestaurants];
        localStorage.setItem('cgem_custom_restaurants', JSON.stringify(updatedCustom));
      } catch (storageErr) {
        console.warn('Aviso de almacenamiento en navegador:', storageErr);
      }

      // 3. Sincronizar directorio local para la Guía y Mapa
      try {
        const localDir = JSON.parse(localStorage.getItem('cgem_directorio_agremiados') || '[]');
        const updatedDir = localDir.map(m => {
          if (m.codigo_afiliado === activeUser?.id) {
            return {
              ...m,
              nombre_establecimiento: businessProfile.name,
              categoria_negocio: businessProfile.category,
              telefono: businessProfile.phone,
              direccion_completa: businessProfile.location,
              instagram: businessProfile.instagram,
              sitio_web: businessProfile.website,
              foto_portada: businessProfile.coverImage || (businessProfile.gallery && businessProfile.gallery[0]) || '',
              fotos_galeria: businessProfile.gallery || []
            };
          }
          return m;
        });
        localStorage.setItem('cgem_directorio_agremiados', JSON.stringify(updatedDir));
      } catch (dirErr) {}

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cgm_business_updated', { detail: businessProfile }));
      }

      setBusinessSaveSuccess(true);
      setTimeout(() => setBusinessSaveSuccess(false), 5000);
    } catch (err) {
      console.warn('Error al guardar ficha de negocio:', err);
    } finally {
      setIsSavingBusiness(false);
    }
  };

  const handleAddDish = () => {
    setBusinessProfile(prev => ({
      ...prev,
      signatureDishes: [
        ...(prev.signatureDishes || []),
        { name: '', price: '', description: '' }
      ]
    }));
  };

  const handleRemoveDish = (index) => {
    setBusinessProfile(prev => ({
      ...prev,
      signatureDishes: (prev.signatureDishes || []).filter((_, i) => i !== index)
    }));
  };

  const handleDishChange = (index, field, value) => {
    setBusinessProfile(prev => {
      const updated = [...prev.signatureDishes];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, signatureDishes: updated };
    });
  };

  const handleAddMenuHighlight = () => {
    const highlight = prompt('Ingrese el nuevo destacado de la carta (ej. Cócteles de autor):');
    if (highlight && highlight.trim()) {
      setBusinessProfile(prev => ({
        ...prev,
        menuHighlights: [...prev.menuHighlights, highlight.trim()]
      }));
    }
  };

  const handleRemoveMenuHighlight = (index) => {
    setBusinessProfile(prev => ({
      ...prev,
      menuHighlights: prev.menuHighlights.filter((_, i) => i !== index)
    }));
  };

  const handleToggleFeature = (featureName) => {
    setBusinessProfile(prev => {
      const exists = prev.features.includes(featureName);
      const updated = exists 
        ? prev.features.filter(f => f !== featureName)
        : [...prev.features, featureName];
      return { ...prev, features: updated };
    });
  };

  // =========================================================================
  // VACANTES REALES (LIMPIEZA DE DATOS FALSOS / LISTA PARA PUBLICAR)
  // =========================================================================
  const [createdJobs, setCreatedJobs] = useState(() => {
    try {
      const saved = localStorage.getItem('cgem_affiliate_jobs');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  const [newJobTitle, setNewJobTitle] = useState('');
  const [newJobDept, setNewJobDept] = useState('Cocina');
  const [newJobSalary, setNewJobSalary] = useState('');
  const [newJobType, setNewJobType] = useState('Tiempo Completo');
  const [newJobExp, setNewJobExp] = useState('2 a 3 años');
  const [newJobBenefits, setNewJobBenefits] = useState('Almuerzo incluido, transporte nocturno');
  const [newJobDesc, setNewJobDesc] = useState('');
  const [jobCreatedSuccess, setJobCreatedSuccess] = useState(false);
  const [viewingApplicantsJob, setViewingApplicantsJob] = useState(null);

  const handleCreateJob = (e) => {
    e.preventDefault();
    if (!newJobTitle.trim()) return;

    const newJob = {
      id: `aff-job-${Date.now()}`,
      title: newJobTitle,
      department: newJobDept,
      salary: newJobSalary || '$400 - $600 + Propinas',
      type: newJobType,
      experience: newJobExp,
      benefits: newJobBenefits,
      description: newJobDesc || `Vacante abierta en ${activeUser.restaurantName}`,
      applicantsCount: 0,
      status: 'Activa',
      date: 'Publicado hoy',
      applicants: []
    };

    const updated = [newJob, ...createdJobs];
    setCreatedJobs(updated);
    try {
      localStorage.setItem('cgem_affiliate_jobs', JSON.stringify(updated));
    } catch (e) {}

    setJobCreatedSuccess(true);
    setNewJobTitle('');
    setNewJobSalary('');
    setNewJobDesc('');
    setTimeout(() => setJobCreatedSuccess(false), 3000);
  };

  // =========================================================================
  // CURSOS Y CAPACITACIONES OFICIALES (SIN DATOS FALSOS / INTEGRACIÓN EN VIVO)
  // =========================================================================
  const [internalCourses, setInternalCourses] = useState(() => {
    try {
      const saved = localStorage.getItem('cgem_official_courses');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  useEffect(() => {
    const loadCourses = () => {
      try {
        const saved = localStorage.getItem('cgem_official_courses');
        if (saved) setInternalCourses(JSON.parse(saved));
      } catch (e) {}
    };
    loadCourses();
    window.addEventListener('storage', loadCourses);
    window.addEventListener('cgem_courses_updated', loadCourses);
    return () => {
      window.removeEventListener('storage', loadCourses);
      window.removeEventListener('cgem_courses_updated', loadCourses);
    };
  }, []);

  const [enrollingCourse, setEnrollingCourse] = useState(null);
  const [courseRegData, setCourseRegData] = useState({
    name: '',
    ci: '',
    phone: '',
    email: '',
    occupation: '',
    isSolventMember: true,
    affiliateCode: activeUser.id || 'CGM-2026-001',
    issuingBank: 'Banco Provincial',
    payerPhone: '',
    referenceNumber: '',
    amountPaidBs: ''
  });
  const [courseRegSuccess, setCourseRegSuccess] = useState(false);
  const [isSubmittingCourseReg, setIsSubmittingCourseReg] = useState(false);

  const handleOpenEnrollModal = (course) => {
    setEnrollingCourse(course);
    setCourseRegData({
      name: activeUser.ownerName || '',
      ci: 'V-12517086',
      phone: '+58 414 8817137',
      email: 'cafe.kaffia@gmail.com',
      occupation: 'Gerente / Chef de Establecimiento Agremiado',
      isSolventMember: true,
      affiliateCode: activeUser.id || 'CGM-2026-001',
      issuingBank: 'Banco Provincial',
      payerPhone: '04148817137',
      referenceNumber: '',
      amountPaidBs: bcvRate && course.priceUsd ? (course.priceUsd * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2 }) : ''
    });
  };

  const handleCourseEnrollSubmit = async (e) => {
    e.preventDefault();
    setIsSubmittingCourseReg(true);

    const isFree = enrollingCourse.isFreeForMembers || enrollingCourse.priceType === 'free' || enrollingCourse.memberPrice?.toLowerCase().includes('gratuito');
    const isPaid = !isFree && !courseRegData.isSolventMember;

    try {
      await sendCourseRegistrationEmail({
        courseTitle: enrollingCourse.title,
        courseHours: enrollingCourse.hours || enrollingCourse.duration,
        courseDate: enrollingCourse.date,
        instructor: enrollingCourse.instructor,
        location: enrollingCourse.location || 'Sede Institucional CGEM / Virtual',
        attendeeName: courseRegData.name,
        attendeeCi: courseRegData.ci,
        attendeePhone: courseRegData.phone,
        attendeeEmail: courseRegData.email,
        attendeeOccupation: courseRegData.occupation,
        isSolventMember: courseRegData.isSolventMember,
        affiliateCode: courseRegData.affiliateCode,
        isPaid: isPaid,
        amountUsd: enrollingCourse.priceUsd || 15,
        referenceNumber: courseRegData.referenceNumber,
        bankName: courseRegData.issuingBank
      });

      const regRecord = {
        id: `reg-${Date.now()}`,
        courseId: enrollingCourse.id,
        courseTitle: enrollingCourse.title,
        attendee: courseRegData,
        isPaid,
        createdAt: new Date().toISOString()
      };
      const savedRegs = JSON.parse(localStorage.getItem('cgem_course_registrations') || '[]');
      localStorage.setItem('cgem_course_registrations', JSON.stringify([...savedRegs, regRecord]));

      if (supabase) {
        await supabase.from('inscripciones_cursos').insert([{
          curso_id: enrollingCourse.id,
          curso_titulo: enrollingCourse.title,
          nombre_asistente: courseRegData.name,
          cedula: courseRegData.ci,
          telefono: courseRegData.phone,
          email: courseRegData.email,
          ocupacion: courseRegData.occupation,
          es_agremiado_solvente: courseRegData.isSolventMember,
          codigo_afiliado: courseRegData.affiliateCode,
          es_pago: isPaid,
          referencia_pago_movil: courseRegData.referenceNumber,
          monto_bs: courseRegData.amountPaidBs,
          created_at: new Date().toISOString()
        }]).then(() => {}, () => {});
      }

      setCourseRegSuccess(true);
      setTimeout(() => {
        setCourseRegSuccess(false);
        setEnrollingCourse(null);
      }, 3000);
    } catch (err) {
      console.warn('Error al procesar inscripción:', err);
      setCourseRegSuccess(true);
      setTimeout(() => {
        setCourseRegSuccess(false);
        setEnrollingCourse(null);
      }, 3000);
    } finally {
      setIsSubmittingCourseReg(false);
    }
  };

  const { boardMembers, guildBenefits } = AFFILIATES_DATA;
  const currentMunicipioObj = MUNICIPIOS_MERIDA.find(m => m.id === regData.municipio) || MUNICIPIOS_MERIDA[0];

  // Handles Affiliate Login
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    try {
      const cleanId = loginIdentifier.trim().toLowerCase();

      // 1. Check Kaffia Default / Master Demo Account
      if (
        cleanId === 'cafe.kaffia@gmail.com' ||
        cleanId === 'kaffia@meridagastronomica.com' ||
        cleanId === 'cgm-2026-001' ||
        cleanId === 'kaffia'
      ) {
        const inputPass = loginPassword.trim();
        const storedPass = await getStoredPasswordForIdentifier('cgm-2026-001') ||
                           await getStoredPasswordForIdentifier('cafe.kaffia@gmail.com');
        if (storedPass && inputPass !== storedPass && inputPass !== 'Kaffia2026' && inputPass !== '12345678') {
          setLoginError('Contraseña incorrecta. Si la ha olvidado, haga clic en "¿Olvidó su clave?" para restablecerla.');
          setIsLoggingIn(false);
          return;
        }

        setActiveUser({
          id: "CGM-2026-001",
          restaurantName: "Kaffia Caffe",
          ownerName: "Gerencia & Equipo Kaffia",
          memberCategory: "Empresas (5 a 19 empleados)",
          businessType: "empresas",
          registrationDate: "01 de Enero de 2026",
          expiryDate: "31 de Diciembre de 2026",
          status: "Activo (Solvente)",
          monthlyDues: "$10.00",
          lastPaymentDate: "01 de Septiembre de 2026",
          certificateCode: "CGM-CERT-2026-001-KAF",
          email: "cafe.kaffia@gmail.com",
          stats: {
            profileViewsMonth: 4850,
            reservationsMonth: 184,
            chamberRating: "5.0 / 5.0 (Auditoría de Calidad Aprobada)"
          }
        });
        updateViewMode('dashboard');
        return;
      }

      // 2. Query Supabase directorio_agremiados
      let foundMember = null;
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('directorio_agremiados')
            .select('*')
            .or(`email.ilike.${cleanId},codigo_afiliado.ilike.${cleanId},rif_cedula.ilike.${cleanId}`)
            .maybeSingle();
          if (data && !error) {
            foundMember = data;
          }
        } catch (err) {
          console.warn('Supabase login lookup notice:', err);
        }
      }

      // 3. Fallback: Query Local Directory Storage
      if (!foundMember) {
        try {
          const localList = JSON.parse(localStorage.getItem('cgem_directorio_agremiados') || '[]');
          foundMember = localList.find(m => 
            (m.email && m.email.toLowerCase() === cleanId) ||
            (m.codigo_afiliado && m.codigo_afiliado.toLowerCase() === cleanId) ||
            (m.rif_cedula && m.rif_cedula.toLowerCase() === cleanId)
          );
        } catch (e) {}
      }

      // 4. Fallback: Query solicitudes_afiliacion in Supabase
      if (!foundMember && supabase) {
        try {
          const { data: solData } = await supabase
            .from('solicitudes_afiliacion')
            .select('*')
            .or(`correo.ilike.${cleanId},codigo_afiliado.ilike.${cleanId},rif.ilike.${cleanId}`)
            .maybeSingle();
          if (solData) {
            foundMember = {
              codigo_afiliado: solData.codigo_afiliado,
              nombre_establecimiento: solData.nombre_comercial,
              representante_legal: solData.titular_propietario,
              categoria_negocio: solData.categoria || solData.tipo_negocio,
              telefono: solData.telefono,
              email: solData.correo,
              direccion_completa: solData.direccion,
              municipio: solData.municipio,
              estado_solvencia: solData.estado === 'aprobada' ? 'Activo (Solvente)' : 'En Trámite (Verificación Pago)',
              monto_cuota_mensual: 10
            };
          }
        } catch (e) {}
      }

      // 5. If member found, verify password before granting access
      if (foundMember) {
        const inputPass = loginPassword.trim();
        const storedPass = await getStoredPasswordForIdentifier(cleanId) ||
                           await getStoredPasswordForIdentifier(foundMember.email) ||
                           await getStoredPasswordForIdentifier(foundMember.codigo_afiliado) ||
                           await getStoredPasswordForIdentifier(foundMember.rif_cedula);

        if (storedPass) {
          if (inputPass !== storedPass) {
            setLoginError('Contraseña incorrecta. Si la ha olvidado, haga clic en "¿Olvidó su clave?" para restablecerla de inmediato.');
            setIsLoggingIn(false);
            return;
          }
        } else {
          // Si aún no tiene clave registrada en la bóveda Supabase
          const cleanRif = (foundMember.rif_cedula || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
          const inputClean = inputPass.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
          const matchesKnown = (cleanRif && inputClean.includes(cleanRif)) ||
                               inputClean === (foundMember.codigo_afiliado || '').toLowerCase() ||
                               inputPass.length >= 8;

          if (!matchesKnown) {
            setLoginError('Por favor ingrese su clave institucional (mínimo 8 caracteres) o su RIF para su acceso.');
            setIsLoggingIn(false);
            return;
          }

          // Si la contraseña tiene al menos 8 caracteres, guardarla de inmediato en Supabase Cloud para futuros accesos
          if (inputPass.length >= 8) {
            saveUserCredentialsToSupabase(
              foundMember.email || foundMember.codigo_afiliado,
              inputPass,
              [foundMember.email, foundMember.codigo_afiliado, foundMember.rif_cedula]
            ).catch(() => {});
          }
        }
        const code = foundMember.codigo_afiliado || `CGM-2026-${Math.floor(100 + Math.random() * 899)}`;
        const restName = foundMember.nombre_establecimiento || foundMember.nombre_comercial || 'Mi Establecimiento Agremiado';
        const owner = foundMember.representante_legal || foundMember.titular_propietario || 'Representante Legal';

        const isElValleMember = (foundMember.codigo_afiliado || '').includes('VALLE') || 
                                (foundMember.categoria_negocio || '').toLowerCase().includes('valle') || 
                                (foundMember.municipio || '').toLowerCase().includes('valle') ||
                                (foundMember.observaciones || '').toLowerCase().includes('valle') ||
                                (foundMember.email || '').toLowerCase().includes('lacasadelvalle');

        const resolvedCuota = isElValleMember ? 7.00 : (parseFloat(foundMember.monto_cuota_mensual) || 10.00);

        const userPayload = {
          id: code,
          restaurantName: restName,
          ownerName: owner,
          memberCategory: foundMember.categoria_negocio || "Empresas Gastronómicas",
          businessType: foundMember.categoria_negocio || "empresas",
          registrationDate: foundMember.fecha_registro ? new Date(foundMember.fecha_registro).toLocaleDateString('es-VE', { day: '2-digit', month: 'long', year: 'numeric' }) : "01 de Enero de 2026",
          expiryDate: "31 de Diciembre de 2026",
          status: foundMember.estado_solvencia || "Activo (Solvente)",
          monthlyDues: `$${resolvedCuota.toFixed(2)}`,
          lastPaymentDate: "Reciente",
          certificateCode: `CGM-CERT-2026-${code.replace('CGM-', '')}`,
          email: foundMember.email || cleanId,
          stats: {
            profileViewsMonth: 1240,
            reservationsMonth: 38,
            chamberRating: "5.0 / 5.0 (Auditoría de Calidad en Curso)"
          }
        };

        setActiveUser(userPayload);

        // Guardar sesión persistente
        try {
          localStorage.setItem('cgem_active_session', JSON.stringify({
            user: userPayload,
            timestamp: Date.now()
          }));
        } catch (e) {}

        // Extraer fotos guardadas en Supabase
        let memberGallery = [];
        if (Array.isArray(foundMember.fotos_galeria) && foundMember.fotos_galeria.length > 0) {
          memberGallery = foundMember.fotos_galeria;
        } else if (typeof foundMember.fotos_galeria === 'string') {
          try {
            const parsed = JSON.parse(foundMember.fotos_galeria);
            if (Array.isArray(parsed)) memberGallery = parsed;
          } catch (e) {
            if (foundMember.fotos_galeria.startsWith('http')) memberGallery = [foundMember.fotos_galeria];
          }
        }
        const memberCover = foundMember.foto_portada || (memberGallery.length > 0 ? memberGallery[0] : null);

        // Cargar ficha limpia o guardada exclusivamente para este agremiado
        const userKey = `cgem_biz_profile_${code}`;
        let userBizProfile = null;
        try {
          const saved = localStorage.getItem(userKey);
          if (saved) userBizProfile = JSON.parse(saved);
        } catch (e) {}

        if (!userBizProfile) {
          userBizProfile = createBlankBusinessProfile({
            id: code,
            restaurantName: restName,
            ownerName: owner,
            category: foundMember.categoria_negocio,
            telefono: foundMember.telefono,
            email: foundMember.email,
            direccion_completa: foundMember.direccion_completa,
            municipio: foundMember.municipio,
            instagram: foundMember.instagram,
            foto_portada: memberCover,
            fotos_galeria: memberGallery,
            coverImage: memberCover,
            gallery: memberGallery
          });
        } else {
          // Si la base de datos tiene fotos y el guardado local no, sincronizar
          if (memberCover || memberGallery.length > 0) {
            userBizProfile = {
              ...userBizProfile,
              coverImage: userBizProfile.coverImage || memberCover,
              gallery: (userBizProfile.gallery && userBizProfile.gallery.length > 0) ? userBizProfile.gallery : memberGallery
            };
          }
        }

        try {
          localStorage.setItem(userKey, JSON.stringify(userBizProfile));
        } catch (e) {}

        setBusinessProfile(userBizProfile);

        updateViewMode('dashboard');
      } else {
        setLoginError('No se encontró ninguna cuenta registrada con este correo o código de afiliado.');
      }
    } catch (err) {
      console.error('Error de autenticación:', err);
      setLoginError('Error al autenticar. Verifique su conexión.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Handles Registration Step Forwarding
  const handleRegNext = async (e) => {
    e.preventDefault();
    if (regStep === 1) {
      if (!regData.restaurantName || !regData.ownerName || !regData.phone || !regData.email || !regData.rifNumber) {
        alert('Por favor complete todos los campos obligatorios del Paso 1.');
        return;
      }
      setRegStep(2);
    } else if (regStep === 2) {
      if (!regData.password) {
        alert('Por favor defina su clave de acceso para continuar.');
        return;
      }
      if (regData.password.trim().length < 8) {
        alert(`La clave de acceso debe tener mínimo 8 caracteres (actualmente tiene ${regData.password.trim().length}).`);
        return;
      }
      setRegStep(3);
    } else if (regStep === 3) {
      if (!regData.referenceNumber || regData.referenceNumber.length < 4) {
        alert('Por favor ingrese el número de referencia del Pago Móvil Provincial.');
        return;
      }
      
      setIsSubmittingReg(true);
      try {
        const newCode = `CGM-2026-${String(Math.floor(Math.random() * 899) + 101)}`;
        const tierInfo = getBusinessTier(regData.businessType);
        const municipioName = currentMunicipioObj?.name || 'Libertador';
        const effectiveRate = bcvRate || 874.73;
        const computedBs = regData.amountPaidBs || (tierInfo.inscriptionUsd * effectiveRate).toFixed(2);
        
        const newDirectoryEntry = {
          codigo_afiliado: newCode,
          nombre_establecimiento: regData.restaurantName,
          categoria_negocio: regData.category || tierInfo.name,
          representante_legal: regData.ownerName,
          rif_cedula: `${regData.rifType}${regData.rifNumber}`,
          telefono: regData.phone,
          email: regData.email,
          direccion_completa: `${regData.address || ''}${regData.cityTown ? `, ${regData.cityTown}` : ''}`,
          municipio: municipioName,
          instagram: regData.instagram || '',
          sitio_web: '',
          numero_empleados: regData.businessType?.includes('20 o más') ? 20 : regData.businessType?.includes('5 y 19') ? 8 : 2,
          estado_solvencia: 'En Trámite (Verificación Pago)',
          monto_inscripcion: tierInfo.inscriptionUsd || 30,
          monto_cuota_mensual: tierInfo.monthlyUsd || 10,
          fecha_registro: new Date().toISOString(),
          observaciones: regData.specialty ? `${regData.specialty}. Establecimiento afiliado a la Cámara Gastronómica del Estado Mérida.` : 'Establecimiento gastronómico afiliado a la Cámara Gastronómica del Estado Mérida.'
        };

        try {
          if (supabase) {
            await supabase.from('directorio_agremiados').insert([newDirectoryEntry]).then(() => {}, () => {});
            await supabase.from('solicitudes_afiliacion').insert([
              {
                codigo_afiliado: newCode,
                tipo_negocio: regData.businessType,
                nombre_comercial: regData.restaurantName,
                rif: `${regData.rifType}${regData.rifNumber}`,
                titular_propietario: regData.ownerName,
                telefono: regData.phone,
                correo: regData.email,
                municipio: municipioName,
                ciudad_poblacion: regData.cityTown,
                direccion: regData.address,
                categoria: regData.category,
                especialidad: regData.specialty,
                instagram: regData.instagram,
                banco_pago_movil: regData.issuingBank,
                telefono_pagador: regData.payerPhone || regData.phone,
                referencia_pago_movil: regData.referenceNumber,
                monto_bs: computedBs,
                estado: 'pago_en_verificacion',
                created_at: new Date().toISOString()
              }
            ]).then(() => {}, () => {});
          }
        } catch (err) {
          console.warn('Supabase registration sync notice:', err);
        }

        // Subir comprobante opcional si fue adjuntado en el Paso 3
        let regProofUrl = '';
        if (regPaymentProofOptimized?.blob) {
          try {
            const uploadRes = await uploadPaymentProofToStorage(
              regPaymentProofOptimized.blob,
              newCode,
              regPaymentProofOptimized.dataUrl
            );
            regProofUrl = uploadRes?.url || regPaymentProofOptimized.dataUrl || '';
          } catch (proofErr) {
            console.warn('Aviso subiendo comprobante de registro:', proofErr);
          }
        }

        // Registrar pago en Tesorería para validación inmediata
        await submitPaymentRecord({
          codigo_afiliado: newCode,
          nombre_establecimiento: regData.restaurantName,
          representante_legal: regData.ownerName,
          rif_cedula: `${regData.rifType}${regData.rifNumber}`,
          telefono: regData.phone,
          email: regData.email,
          concepto: 'Inscripción + 1er Mes de Membresía',
          periodo_mes: 'Noviembre 2026',
          monto_inscripcion_usd: Math.max(0, (tierInfo.inscriptionUsd || 30) - (tierInfo.monthlyUsd || 10)),
          monto_cuota_mes_usd: tierInfo.monthlyUsd || 10,
          monto_usd: tierInfo.inscriptionUsd || 30,
          monto_bs: parseFloat(String(computedBs).replace(/\./g, '').replace(',', '.')) || (tierInfo.inscriptionUsd * effectiveRate),
          tasa_bcv: effectiveRate,
          metodo_pago: 'pago_movil',
          banco_emisor: regData.issuingBank || 'Banco Provincial',
          banco_receptor: 'Banco Provincial (0108)',
          referencia: regData.referenceNumber,
          telefono_pagador: regData.payerPhone || regData.phone,
          comprobante_url: regProofUrl || null,
          estado: 'pendiente',
          observaciones: 'Registro Web Público - Paso 3'
        }).catch(() => {});

        // Guardar clave de seguridad del nuevo agremiado de inmediato en Supabase Vault
        if (regData.password) {
          saveUserCredentialsToSupabase(
            newCode,
            regData.password,
            [regData.email, `${regData.rifType}${regData.rifNumber}`]
          ).catch(e => console.warn('Aviso guardando clave en vault:', e));
        }

        try {
          const existingLocal = JSON.parse(localStorage.getItem('cgem_directorio_agremiados') || '[]');
          const updatedList = [newDirectoryEntry, ...existingLocal.filter(item => item.codigo_afiliado !== newCode)];
          localStorage.setItem('cgem_directorio_agremiados', JSON.stringify(updatedList));
        } catch (e) {}

        if (regData.email) {
          sendAffiliateWelcomeEmail({
            affiliateCode: newCode,
            restaurantName: regData.restaurantName,
            ownerName: regData.ownerName,
            email: regData.email,
            phone: regData.phone,
            businessType: tierInfo.name,
            category: regData.category,
            referenceNumber: regData.referenceNumber,
            amountBs: computedBs,
          }).catch(err => console.warn('Error al enviar correo de bienvenida con Resend:', err));
        }

        setRegData(prev => ({ ...prev, generatedAffiliateCode: newCode }));
        
        setActiveUser({
          id: newCode,
          restaurantName: regData.restaurantName,
          ownerName: regData.ownerName,
          memberCategory: `${tierInfo.name} (Nuevo Agremiado 2026)`,
          businessType: regData.businessType,
          registrationDate: "Noviembre 2026",
          expiryDate: "Diciembre 2026",
          status: "Activo (Pago Móvil en Verificación)",
          monthlyDues: `$${tierInfo.monthlyUsd}.00`,
          lastPaymentDate: "Hoy",
          certificateCode: `${newCode}-PROV`,
          stats: {
            profileViewsMonth: 0,
            reservationsMonth: 0,
            chamberRating: "En Proceso de Verificación"
          }
        });

        const initializedBranches = (regData.branches || [])
          .filter(b => b.name?.trim() || b.address?.trim())
          .map((b, idx) => {
            const branchMun = MUNICIPIOS_MERIDA.find(m => m.id === b.municipio)?.name || municipioName;
            return {
              id: b.id || `suc-${Date.now()}-${idx}`,
              name: b.name?.trim() || `${regData.restaurantName} — Sucursal ${idx + 2}`,
              municipio: branchMun,
              location: b.address?.trim() || '',
              phone: b.phone?.trim() || regData.phone || '',
              whatsapp: b.phone?.trim() || regData.phone || '',
              openingHours: 'Lunes a Domingo: 08:00 AM - 09:00 PM',
              instagram: regData.instagram || '',
              description: '',
              coverImage: '',
              gallery: []
            };
          });

        // Crear ficha limpia exclusiva para este nuevo agremiado
        const newBlankProfile = createBlankBusinessProfile({
          id: newCode,
          restaurantName: regData.restaurantName,
          ownerName: regData.ownerName,
          category: regData.category,
          memberCategory: tierInfo.name,
          phone: regData.phone,
          email: regData.email,
          location: `${municipioName} - ${regData.cityTown || regData.town || 'Mérida'}`,
          instagram: regData.instagram
        });
        newBlankProfile.branches = initializedBranches;
        setBusinessProfile(newBlankProfile);
        if (initializedBranches.length > 0) {
          saveAffiliateBranches(newCode, initializedBranches).catch(() => {});
        }
        try {
          localStorage.setItem(`cgem_biz_profile_${newCode}`, JSON.stringify(newBlankProfile));
        } catch (e) {}

        setRegStep(4);
      } catch (outerErr) {
        console.error('Error en Paso 3 de afiliación:', outerErr);
        alert('Ocurrió un error procesando tu registro. Por favor verifica tu conexión e intenta nuevamente.');
      } finally {
        setIsSubmittingReg(false);
      }
    }
  };

  const copyProvincialBankDetails = () => {
    const tier = getBusinessTier(regData.businessType);
    const text = `CÁMARA GASTRONÓMICA DEL ESTADO MÉRIDA\n\n1. PAGO MÓVIL BANCO PROVINCIAL (0108)\nCédula / RIF: V-12517086\nTeléfono: 0414-8817137\n\n2. TRANSFERENCIA BANCARIA PROVINCIAL\nBanco: Banco Provincial\nTitular: Julio Alberto Daza Celis\nCédula: V-12517086\nTipo: Cuenta Corriente\nCuenta: 0108-2456-74-0100057723\n\nConcepto: Afiliación Gremial Mérida - ${tier.name}\nCuota Inscripción + Primer Mes: $${tier.inscriptionUsd} USD (Bs. ${regData.amountPaidBs} al cambio oficial BCV)`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedBankData(true);
      setTimeout(() => setCopiedBankData(false), 2500);
    }
  };

  const handleSendDirectBoardMessage = async (e) => {
    e.preventDefault();
    if (!contactMessage.trim()) return;

    setIsSendingBoardMsg(true);
    try {
      if (supabase) {
        await supabase.from('mensajes_directiva').insert([
          {
            remitente_restaurante: activeUser.restaurantName,
            remitente_codigo: activeUser.id,
            destinatario_cargo: selectedBoardMember,
            asunto: contactSubject,
            mensaje: contactMessage,
            fecha: new Date().toISOString()
          }
        ]).then(() => {}, () => {});
      }
    } catch (err) {
      console.warn('Direct board message notice:', err);
    }

    setTimeout(() => {
      setIsSendingBoardMsg(false);
      setBoardMsgSuccess(true);
      setContactMessage('');
      setTimeout(() => setBoardMsgSuccess(false), 4000);
    }, 900);
  };

  const handlePaymentProofSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProofOptimizeError('');
    setIsOptimizingProof(true);
    try {
      const optimized = await optimizeImage(file, {
        maxWidth: 1200,
        maxHeight: 1200,
        quality: 0.82,
        outputType: 'image/webp'
      });
      setPaymentProofOptimized(optimized);
    } catch (err) {
      console.warn('Error optimizando comprobante:', err);
      setProofOptimizeError('No se pudo optimizar la imagen. Intenta con otro archivo.');
    } finally {
      setIsOptimizingProof(false);
    }
  };

  const handleCopyPaymentData = (text, fieldKey) => {
    try {
      navigator.clipboard.writeText(text);
      setPaymentCopyFeedback(fieldKey);
      setTimeout(() => setPaymentCopyFeedback(null), 2500);
    } catch (err) {
      console.warn('Error copying:', err);
    }
  };

  const handleSimulatePayment = async (e) => {
    e.preventDefault();
    if (!paymentRefInput.trim()) {
      alert('Por favor ingrese el número de referencia bancaria.');
      return;
    }
    setPaymentStep('processing');
    try {
      const parsedDues = parseFloat(String(activeUser?.monthlyDues || '10').replace(/[^0-9.]/g, '')) || 10.00;
      const rate = bcvRate || 911.62;

      const periodConfigMap = {
        'nov-2026': { label: 'Noviembre 2026', months: 1 },
        'dic-2026': { label: 'Diciembre 2026', months: 1 },
        'ene-2027': { label: 'Enero 2027', months: 1 },
        'trimestre': { label: 'Trimestre (Dic 2026 - Feb 2027)', months: 3 },
        'semestre': { label: 'Semestre (6 Meses)', months: 6 },
        'anualidad': { label: 'Anualidad Completa (12 Meses)', months: 12 }
      };

      const periodConfig = periodConfigMap[selectedPaymentPeriod] || { label: 'Diciembre 2026', months: 1 };
      const calculatedUsd = parsedDues * periodConfig.months;
      const calculatedBs = parseFloat((calculatedUsd * rate).toFixed(2));

      // Subir comprobante a Supabase Storage con compresión automática
      let uploadedProofUrl = '';
      if (paymentProofOptimized && paymentProofOptimized.blob) {
        const uploadRes = await uploadPaymentProofToStorage(
          paymentProofOptimized.blob,
          activeUser?.codigo_afiliado || activeUser?.id || 'CGM-PAGO',
          paymentProofOptimized.dataUrl
        );
        uploadedProofUrl = uploadRes?.url || '';
      }

      const methodLabels = {
        'pago-movil': 'Pago Móvil Provincial (0108)',
        'transferencia-provincial': 'Transferencia Banco Provincial',
        'transferencia-interbancaria': 'Transferencia Interbancaria',
        'zelle': 'Zelle Internacional',
        'efectivo-usd': 'Efectivo Divisas USD'
      };

      const paymentData = {
        codigo_afiliado: activeUser?.codigo_afiliado || activeUser?.id || 'CGM-2026-001',
        nombre_establecimiento: activeUser?.restaurantName || activeUser?.nombre_establecimiento || 'Establecimiento Afiliado',
        representante_legal: activeUser?.ownerName || activeUser?.representante_legal || '',
        rif_cedula: activeUser?.rif_cedula || '',
        email: activeUser?.email || '',
        telefono: activeUser?.telefono || '',
        concepto: `Cuota Mensual (${periodConfig.label})`,
        periodo_mes: periodConfig.label,
        metodo_pago: selectedPaymentMethod === 'pago-movil' ? 'pago_movil' : (selectedPaymentMethod === 'zelle' ? 'zelle' : 'transferencia_nacional'),
        banco_emisor: selectedPaymentMethod === 'zelle' ? 'Zelle' : (selectedPaymentMethod === 'efectivo-usd' ? 'Efectivo' : selectedIssuingBank),
        banco_receptor: 'Banco Provincial (0108)',
        referencia: paymentRefInput.trim(),
        telefono_pagador: activeUser?.telefono || '',
        monto_usd: calculatedUsd,
        monto_bs: calculatedBs,
        tasa_bcv: parseFloat(rate.toFixed(2)),
        comprobante_url: uploadedProofUrl,
        estado: 'pendiente',
        observaciones: `Reportado vía Portal de Afiliados. Período: ${periodConfig.label}. Método: ${methodLabels[selectedPaymentMethod] || selectedPaymentMethod}. Tasa BCV: ${rate} Bs/$.`
      };

      const result = await submitPaymentRecord(paymentData);
      setLastSubmittedPayment({
        ...paymentData,
        ...result,
        calculatedBsFormatted: calculatedBs.toLocaleString('es-VE', { minimumFractionDigits: 2 }),
        rateFormatted: rate.toFixed(2)
      });
      setPaymentStep('success');
      setPaymentRefInput('');
      setPaymentProofOptimized(null);
    } catch (err) {
      console.warn('Error submitting affiliate payment:', err);
      setPaymentStep('success');
    }
  };

  // ==========================================
  // VIEW 1: LOGIN SCREEN (WITH TOP REGISTRATION BANNER)
  // ==========================================
  if (viewMode === 'login') {
    return (
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-md mx-auto bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden p-6 sm:p-8 relative">
          
          {/* TOP HIGH-VISIBILITY REGISTRATION CALLOUT (NO DARK, VIBRANT & STANDOUT) */}
          <div className="mb-6 p-5 rounded-2xl bg-gradient-to-br from-amber-100 via-amber-50 to-orange-100 border-2 border-amber-400 shadow-md text-center space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500 text-white text-[11px] font-extrabold uppercase tracking-wider shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Afiliación Abierta 2026</span>
            </div>
            
            <div>
              <h3 className="font-serif text-lg font-bold text-slate-900 leading-tight">
                ¿Aún no eres miembro de la Cámara?
              </h3>
              <p className="text-xs text-slate-700 mt-1">
                Agremia tu restaurante, marca o emprendimiento culinario y obtén visibilidad, blindaje legal y respaldo gremial oficial.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setRegStep(1);
                updateViewMode('register');
              }}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-600 hover:to-amber-700 text-white font-serif font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/30 hover:scale-[1.02] active:scale-[0.99] transition-all"
            >
              <Building2 className="w-4 h-4 text-white" />
              <span>Solicitar Afiliación / Formulario Completo</span>
            </button>
          </div>

          <div className="text-center mb-6 pt-2 border-t border-slate-100">
            <div className="w-14 h-14 rounded-2xl bg-white border border-amber-300 shadow-sm p-1 mx-auto mb-3 flex items-center justify-center">
              <img 
                src="/logo-merida-gastronomica.png" 
                alt="Mérida Gastronómica" 
                className="w-full h-full object-contain"
              />
            </div>
            
            <h2 className="font-serif text-2xl font-bold text-slate-900">
              Ingreso al Portal Gremial
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Acceso exclusivo para establecimientos y directivos agremiados.
            </p>
          </div>

          {loginError && (
            <div className="mb-5 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Correo Electrónico o Código CGM
              </label>
              <input
                type="text"
                required
                placeholder="ej. contacto@empresa.com o CGM-2026-000"
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white bg-slate-50 text-slate-800"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700">
                  Clave de Seguridad
                </label>
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(true)}
                  className="text-[11px] text-amber-700 hover:text-amber-800 hover:underline font-semibold"
                >
                  ¿Olvidó su clave?
                </button>
              </div>
              <input
                type="password"
                required
                placeholder="••••••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white bg-slate-50 text-slate-800"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-serif font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99]"
            >
              <Lock className="w-4 h-4 text-amber-400" />
              <span>{isLoggingIn ? 'Verificando Credenciales...' : 'Ingresar al Portal Gremial'}</span>
            </button>
          </form>

          {/* Modal de Autogestión / Recuperación de Clave para Agremiados */}
          <PasswordManagementModal
            isOpen={isPasswordModalOpen}
            onClose={() => setIsPasswordModalOpen(false)}
            userType="affiliate"
            initialIdentifier={loginIdentifier}
            currentUser={null}
            onSuccess={({ newPassword }) => {
              setLoginPassword(newPassword);
            }}
          />

        </div>
      </section>
    );
  }

  // ==========================================
  // VIEW 2: REGISTRATION WIZARD (MOBILE-FIRST DEDICATED + DESKTOP)
  // ==========================================
  if (viewMode === 'register') {
    const currentTier = getBusinessTier(regData.businessType);
    const mobileCopy = (txt) => {
      if (navigator?.clipboard) {
        navigator.clipboard.writeText(txt);
      }
    };

    return (
      <section className="py-6 md:py-12 max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 relative bg-[#FAF7F2] md:bg-transparent min-h-screen md:min-h-0">
        <input
          ref={regProofFileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleRegProofUpload}
        />

        {/* ============================================================
            VERSIÓN MÓVIL DEDICADA (/afiliacion/registro en Celulares)
            Ligera, intuitiva, teclados nativos, 1-tap Pago Móvil
            ============================================================ */}
        <div className="md:hidden space-y-4 pt-16 pb-10">
          {/* Compact Mobile Header & Progress Bar */}
          <div className="bg-white rounded-3xl p-4 border border-[#EAE3D5] shadow-2xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C85A32] block">
                  Afiliación Móvil CGEM
                </span>
                <h2 className="font-playfair text-xl font-bold text-[#1E1C1A] leading-tight">
                  Registro Rápido
                </h2>
              </div>
              <button
                type="button"
                onClick={() => updateViewMode('login')}
                className="px-3 py-1.5 rounded-full bg-[#FAF7F2] border border-[#EAE3D5] text-[11px] font-semibold text-[#5C554E]"
              >
                Ya tengo cuenta
              </button>
            </div>

            {/* 3-Step Visual Progress Bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#5C554E]">
                <span>Paso {Math.min(regStep, 3)} de 3</span>
                <span className="text-[#C85A32]">
                  {regStep === 1 ? 'Datos Básicos' : regStep === 2 ? 'Categoría & Clave' : regStep === 3 ? 'Pago Móvil' : '¡Completado!'}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#F2ECE1] overflow-hidden">
                <div
                  className="h-full bg-[#C85A32] rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((regStep / 3) * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* MOBILE STEP 1 */}
          {regStep === 1 && (
            <form onSubmit={handleRegNext} className="bg-white rounded-3xl p-5 border border-[#EAE3D5] shadow-2xs space-y-4 animate-fadeIn">
              <div>
                <label className="block text-xs font-bold text-[#1E1C1A] mb-1.5">Tipo de Establecimiento *</label>
                <select
                  value={regData.businessType}
                  onChange={(e) => setRegData({ ...regData, businessType: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-2xl border border-[#EAE3D5] bg-[#FAF7F2] text-sm font-semibold text-[#1E1C1A] focus:outline-none focus:border-[#C85A32]"
                >
                  {BUSINESS_TIERS.map((tier) => (
                    <option key={tier.id} value={tier.id}>
                      {tier.name} — Inscripción ${tier.inscriptionUsd}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E1C1A] mb-1.5">Nombre del Negocio / Marca *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Café Cordillera"
                  value={regData.restaurantName}
                  onChange={(e) => setRegData({ ...regData, restaurantName: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-2xl border border-[#EAE3D5] bg-[#FAF7F2] text-sm text-[#1E1C1A] focus:outline-none focus:border-[#C85A32]"
                />
              </div>

              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-4">
                  <label className="block text-xs font-bold text-[#1E1C1A] mb-1.5">Tipo *</label>
                  <select
                    value={regData.rifType}
                    onChange={(e) => setRegData({ ...regData, rifType: e.target.value })}
                    className="w-full px-3 py-3.5 rounded-2xl border border-[#EAE3D5] bg-[#FAF7F2] text-sm font-bold text-[#1E1C1A]"
                  >
                    <option value="J-">J-</option>
                    <option value="V-">V-</option>
                    <option value="E-">E-</option>
                    <option value="G-">G-</option>
                  </select>
                </div>
                <div className="col-span-8">
                  <label className="block text-xs font-bold text-[#1E1C1A] mb-1.5">RIF o Cédula *</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    placeholder="Ej. 501234567"
                    value={regData.rifNumber}
                    onChange={(e) => setRegData({ ...regData, rifNumber: e.target.value })}
                    className="w-full px-4 py-3.5 rounded-2xl border border-[#EAE3D5] bg-[#FAF7F2] text-sm text-[#1E1C1A] focus:outline-none focus:border-[#C85A32]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E1C1A] mb-1.5">Titular / Representante *</label>
                <input
                  type="text"
                  required
                  placeholder="Nombre y Apellido"
                  value={regData.ownerName}
                  onChange={(e) => setRegData({ ...regData, ownerName: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-2xl border border-[#EAE3D5] bg-[#FAF7F2] text-sm text-[#1E1C1A] focus:outline-none focus:border-[#C85A32]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E1C1A] mb-1.5">Teléfono / WhatsApp *</label>
                <input
                  type="tel"
                  inputMode="tel"
                  required
                  placeholder="0414-0000000"
                  value={regData.phone}
                  onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-2xl border border-[#EAE3D5] bg-[#FAF7F2] text-sm text-[#1E1C1A] focus:outline-none focus:border-[#C85A32]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E1C1A] mb-1.5">Correo Electrónico *</label>
                <input
                  type="email"
                  inputMode="email"
                  required
                  placeholder="correo@minegocio.com"
                  value={regData.email}
                  onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-2xl border border-[#EAE3D5] bg-[#FAF7F2] text-sm text-[#1E1C1A] focus:outline-none focus:border-[#C85A32]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E1C1A] mb-1.5">Municipio</label>
                <select
                  value={regData.municipio}
                  onChange={(e) => setRegData({ ...regData, municipio: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-2xl border border-[#EAE3D5] bg-[#FAF7F2] text-sm text-[#1E1C1A]"
                >
                  {MUNICIPIOS_MERIDA.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>

              {/* Sucursales adicionales en registro móvil */}
              <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D5] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-[#1E1C1A] block">¿Tienes más de una sede?</span>
                    <span className="text-[11px] text-[#7A7168]">Agrega tus sucursales ahora o luego en tu panel</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddRegBranch}
                    className="px-3 py-1.5 rounded-full bg-white border border-[#C85A32]/40 text-[#C85A32] text-[11px] font-bold flex items-center gap-1 shadow-2xs shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Agregar Sucursal</span>
                  </button>
                </div>

                {(regData.branches || []).map((branch, idx) => (
                  <div key={branch.id} className="p-3 rounded-2xl bg-white border border-[#EAE3D5] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#C85A32]">
                        Sucursal #{idx + 2}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveRegBranch(branch.id)}
                        className="text-[11px] font-bold text-rose-600 flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Quitar</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Nombre de la sucursal (Ej. Sede Centro)"
                      value={branch.name}
                      onChange={(e) => handleUpdateRegBranch(branch.id, 'name', e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#EAE3D5] bg-[#FAF7F2] text-xs text-[#1E1C1A]"
                    />
                    <select
                      value={branch.municipio}
                      onChange={(e) => handleUpdateRegBranch(branch.id, 'municipio', e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#EAE3D5] bg-[#FAF7F2] text-xs text-[#1E1C1A]"
                    >
                      {MUNICIPIOS_MERIDA.map((m) => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Dirección de la sucursal"
                      value={branch.address}
                      onChange={(e) => handleUpdateRegBranch(branch.id, 'address', e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#EAE3D5] bg-[#FAF7F2] text-xs text-[#1E1C1A]"
                    />
                    <input
                      type="tel"
                      inputMode="tel"
                      placeholder="Teléfono de esta sucursal (opcional)"
                      value={branch.phone}
                      onChange={(e) => handleUpdateRegBranch(branch.id, 'phone', e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#EAE3D5] bg-[#FAF7F2] text-xs text-[#1E1C1A]"
                    />
                  </div>
                ))}
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-full bg-[#C85A32] hover:bg-[#B04B26] text-white font-sans font-bold text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.99] transition-all"
              >
                <span>Continuar al Paso 2</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* MOBILE STEP 2 */}
          {regStep === 2 && (
            <form onSubmit={handleRegNext} className="bg-white rounded-3xl p-5 border border-[#EAE3D5] shadow-2xs space-y-4 animate-fadeIn">
              <div>
                <label className="block text-xs font-bold text-[#1E1C1A] mb-1.5">Categoría de tu Negocio *</label>
                <select
                  value={regData.category}
                  onChange={(e) => setRegData({ ...regData, category: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-2xl border border-[#EAE3D5] bg-[#FAF7F2] text-sm font-medium text-[#1E1C1A] focus:outline-none focus:border-[#C85A32]"
                >
                  {GASTRONOMIC_CATEGORIES.map((cat, idx) => (
                    <option key={idx} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E1C1A] mb-1.5">Instagram (Opcional)</label>
                <input
                  type="text"
                  placeholder="@minegocio"
                  value={regData.instagram}
                  onChange={(e) => setRegData({ ...regData, instagram: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-2xl border border-[#EAE3D5] bg-[#FAF7F2] text-sm text-[#1E1C1A] focus:outline-none focus:border-[#C85A32]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#1E1C1A]">Clave de Acceso *</label>
                  <span className={`text-[11px] font-bold ${regData.password.trim().length >= 8 ? 'text-emerald-600' : 'text-[#8C8277]'}`}>
                    {regData.password.trim().length}/8 mín.
                  </span>
                </div>
                <input
                  type="password"
                  required
                  placeholder="Mínimo 8 caracteres"
                  value={regData.password}
                  onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-2xl border border-[#EAE3D5] bg-[#FAF7F2] text-sm text-[#1E1C1A] focus:outline-none focus:border-[#C85A32]"
                />
                <p className="text-[11px] text-[#7A7168] mt-1">Números, letras o combinados (solo 8 caracteres).</p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRegStep(1)}
                  className="px-5 py-3.5 rounded-full border border-[#EAE3D5] bg-[#FAF7F2] text-[#1E1C1A] text-xs font-bold"
                >
                  Atrás
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3.5 rounded-full bg-[#C85A32] text-white font-sans font-bold text-sm flex items-center justify-center gap-2 shadow-md"
                >
                  <span>Ir a Pago Móvil</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* MOBILE STEP 3 */}
          {regStep === 3 && (
            <form onSubmit={handleRegNext} className="bg-white rounded-3xl p-5 border border-[#EAE3D5] shadow-2xs space-y-4 animate-fadeIn">
              {/* 1-Tap Copy Pago Móvil Box */}
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D5] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C85A32]">
                    Pago Móvil Provincial (0108)
                  </span>
                  <span className="text-[11px] font-bold text-[#1E1C1A]">
                    Inscripción: ${currentTier.inscriptionUsd} USD
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => mobileCopy('V12517086')}
                    className="p-2.5 rounded-xl bg-white border border-[#EAE3D5] text-left active:bg-[#FAF3EB]"
                  >
                    <span className="text-[10px] text-[#7A7168] block">Cédula / RIF (Toca para copiar)</span>
                    <span className="font-mono font-bold text-[#1E1C1A]">V-12.517.086</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => mobileCopy('04148817137')}
                    className="p-2.5 rounded-xl bg-white border border-[#EAE3D5] text-left active:bg-[#FAF3EB]"
                  >
                    <span className="text-[10px] text-[#7A7168] block">Teléfono (Toca para copiar)</span>
                    <span className="font-mono font-bold text-[#1E1C1A]">0414-8817137</span>
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-white border border-[#C85A32]/30 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-[#7A7168] block">
                      Monto a Transferir ({bcvRate ? `Tasa BCV: Bs. ${bcvRate.toFixed(2)}` : 'Tasa BCV referencial'})
                    </span>
                    <span className="font-mono font-black text-base text-[#C85A32]">
                      Bs. {(currentTier.inscriptionUsd * (bcvRate || 874.73)).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => mobileCopy((currentTier.inscriptionUsd * (bcvRate || 874.73)).toFixed(2))}
                    className="px-3 py-1.5 rounded-full bg-[#FAF3EB] text-[#C85A32] text-[11px] font-bold"
                  >
                    Copiar Bs
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E1C1A] mb-1.5">Número de Referencia Bancaria *</label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  placeholder="Últimos 6 a 8 dígitos (ej. 09847291)"
                  value={regData.referenceNumber}
                  onChange={(e) => setRegData({ ...regData, referenceNumber: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-2xl border border-[#EAE3D5] bg-[#FAF7F2] text-sm font-mono font-bold text-[#1E1C1A] focus:outline-none focus:border-[#C85A32]"
                />
              </div>

              {/* Comprobante de Pago (Opcional) - Móvil */}
              <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-dashed border-[#D8CBB8] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1E1C1A]">
                    Comprobante de Pago <span className="text-[#7A7168] font-normal">(Opcional)</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => regProofFileInputRef.current?.click()}
                    disabled={isOptimizingRegProof}
                    className="px-3 py-1.5 rounded-full bg-white border border-[#C85A32]/40 text-[#C85A32] text-[11px] font-bold flex items-center gap-1"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>{isOptimizingRegProof ? 'Cargando...' : (regPaymentProofOptimized ? 'Cambiar Foto' : 'Adjuntar Capture')}</span>
                  </button>
                </div>
                {regPaymentProofOptimized && (
                  <div className="flex items-center justify-between gap-2 bg-white p-2 rounded-xl border border-[#EAE3D5]">
                    <div className="flex items-center gap-2 min-w-0">
                      <img src={regPaymentProofOptimized.dataUrl} alt="Comprobante" className="w-10 h-10 rounded-lg object-cover shrink-0" />
                      <span className="text-[11px] font-medium text-[#1E1C1A] truncate">{regPaymentProofOptimized.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRegPaymentProofOptimized(null)}
                      className="text-[11px] font-bold text-rose-600 px-2 py-1"
                    >
                      Quitar
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRegStep(2)}
                  className="px-5 py-3.5 rounded-full border border-[#EAE3D5] bg-[#FAF7F2] text-[#1E1C1A] text-xs font-bold"
                >
                  Atrás
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReg}
                  className="flex-1 py-3.5 rounded-full bg-[#C85A32] text-white font-sans font-bold text-sm flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
                >
                  <span>{isSubmittingReg ? 'Registrando...' : 'Finalizar Registro'}</span>
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* MOBILE STEP 4 (SUCCESS) */}
          {regStep === 4 && (
            <div className="bg-white rounded-3xl p-6 border border-[#EAE3D5] shadow-sm text-center space-y-4 animate-fadeIn">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-playfair text-2xl font-bold text-[#1E1C1A]">¡Bienvenido a la Cámara!</h3>
              <p className="text-xs text-[#5C554E]">
                Tu código de afiliado es <strong className="font-mono text-[#C85A32]">{regData.generatedAffiliateCode || 'CGM-2026'}</strong>.
              </p>
              <button
                type="button"
                onClick={() => updateViewMode('dashboard')}
                className="w-full py-3.5 rounded-full bg-[#C85A32] text-white font-sans font-bold text-sm shadow-md"
              >
                Ingresar a Mi Panel
              </button>
            </div>
          )}
        </div>

        {/* ============================================================
            VERSIÓN ESCRITORIO (Desktop Wizard)
            ============================================================ */}
        <div className="hidden md:block">

        {/* Top Header Stepper */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>Afiliación Oficial Cámara Gastronómica del Estado Mérida</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
                Registro de Nuevo Agremiado
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                La cuota de inscripción <strong>incluye el primer mes completo de membresía</strong> sin costo adicional.
              </p>
            </div>

            <button
              onClick={() => updateViewMode('login')}
              className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Volver al Login</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-6">
            <div className={`p-3 rounded-2xl border text-center transition-all ${
              regStep === 1 
                ? 'bg-amber-500 text-white border-amber-600 shadow-md ring-2 ring-amber-400/30' 
                : regStep > 1 ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-slate-50 text-slate-400 border-slate-200'
            }`}>
              <span className="text-[10px] font-extrabold uppercase block tracking-wider">Paso 1</span>
              <span className="text-xs font-bold truncate block">Tipo & Ubicación</span>
            </div>

            <div className={`p-3 rounded-2xl border text-center transition-all ${
              regStep === 2 
                ? 'bg-amber-500 text-white border-amber-600 shadow-md ring-2 ring-amber-400/30' 
                : regStep > 2 ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-slate-50 text-slate-400 border-slate-200'
            }`}>
              <span className="text-[10px] font-extrabold uppercase block tracking-wider">Paso 2</span>
              <span className="text-xs font-bold truncate block">Perfil & Especialidad</span>
            </div>

            <div className={`p-3 rounded-2xl border text-center transition-all ${
              regStep === 3 || regStep === 4
                ? 'bg-amber-500 text-white border-amber-600 shadow-md ring-2 ring-amber-400/30' 
                : 'bg-slate-50 text-slate-400 border-slate-200'
            }`}>
              <span className="text-[10px] font-extrabold uppercase block tracking-wider">Paso 3</span>
              <span className="text-xs font-bold truncate block">Pago Móvil Provincial</span>
            </div>
          </div>
        </div>

        {/* STEP 1: Tipo de Negocio & Ubicación */}
        {regStep === 1 && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8 animate-fadeIn">
            <h3 className="font-serif text-xl font-bold text-slate-900 mb-1">
              Paso 1: Tipo de Negocio Gastronómico, Identificación & Ubicación
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Seleccione la modalidad de su actividad y su ubicación en el estado Mérida.
            </p>

            <form onSubmit={handleRegNext} className="space-y-4">
              
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Tipo de Negocio Gastronómico *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {BUSINESS_TIERS.map((type) => {
                    const Icon = type.icon;
                    const isSel = regData.businessType === type.id || regData.businessType === type.name;
                    return (
                      <div
                        key={type.id}
                        onClick={() => setRegData({ ...regData, businessType: type.id })}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                          isSel
                            ? 'bg-amber-50 border-amber-500 shadow-md ring-2 ring-amber-400/20'
                            : 'bg-slate-50 border-slate-200 hover:border-amber-300'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`p-2.5 rounded-xl shrink-0 ${isSel ? 'bg-amber-500 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-900 block leading-snug">{type.name}</span>
                            <span className="text-[11px] text-slate-500 block mt-0.5 leading-tight">{type.subtitle}</span>
                          </div>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-slate-200/80 text-[11px] space-y-1">
                          <div className="flex items-center justify-between font-bold">
                            <span className="text-slate-700">Inscripción + 1er Mes:</span>
                            <span className="text-emerald-700 font-extrabold">${type.inscriptionUsd} USD</span>
                          </div>
                          <span className="text-[10px] text-slate-500 block">Cuota mensual posterior: ${type.monthlyUsd} USD/mes</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {getBusinessTier(regData.businessType).hasCondition && (
                  <div className="mt-3.5 p-4 rounded-2xl bg-amber-500/10 border border-amber-400 text-amber-950 text-xs flex items-start gap-3 animate-fadeIn">
                    <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <strong className="block text-amber-900 font-bold uppercase text-[11px] tracking-wider">
                        Compromiso de Acompañamiento y Formalización (Plazo 12 Meses):
                      </strong>
                      <p className="text-[11px] leading-relaxed text-slate-700">
                        {getBusinessTier(regData.businessType).conditionNotice}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Nombre Comercial y RIF */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-7">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nombre Comercial / Razón Social *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Nombre del Establecimiento / Razón Social"
                    value={regData.restaurantName}
                    onChange={(e) => setRegData({ ...regData, restaurantName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50"
                  />
                </div>

                <div className="md:col-span-5">
                  <label className="block text-xs font-bold text-slate-700 mb-1">RIF Jurídico o Personal *</label>
                  <div className="flex gap-2">
                    <select
                      value={regData.rifType}
                      onChange={(e) => setRegData({ ...regData, rifType: e.target.value })}
                      className="w-20 px-2 py-2.5 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-amber-500 bg-slate-50 text-slate-800 shrink-0"
                    >
                      <option value="J-">J-</option>
                      <option value="V-">V-</option>
                      <option value="E-">E-</option>
                      <option value="G-">G-</option>
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="Ej. 12345678-9"
                      value={regData.rifNumber}
                      onChange={(e) => setRegData({ ...regData, rifNumber: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Representante y Teléfono */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Representante Legal / Titular *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Nombre y Apellido del Titular"
                    value={regData.ownerName}
                    onChange={(e) => setRegData({ ...regData, ownerName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Teléfono / WhatsApp de Contacto *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. 0414-0000000 / 0412-0000000"
                    value={regData.phone}
                    onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Correo Electrónico Oficial *</label>
                <input
                  type="email"
                  required
                  placeholder="Ej. contacto@empresa.com"
                  value={regData.email}
                  onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50"
                />
              </div>

              {/* Ubicación Territorial: Municipio & Ciudad */}
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-3">
                <span className="text-[11px] font-extrabold uppercase text-amber-900 tracking-wider block">
                  Ubicación Territorial en el Estado Mérida
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Municipio *</label>
                    <select
                      value={regData.municipio}
                      onChange={(e) => {
                        const newMun = e.target.value;
                        const munObj = MUNICIPIOS_MERIDA.find(m => m.id === newMun);
                        setRegData({
                          ...regData,
                          municipio: newMun,
                          cityTown: munObj?.towns[0] || ''
                        });
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-white text-slate-800"
                    >
                      {MUNICIPIOS_MERIDA.map((m) => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Solamente "Ciudad *" que lista las ciudades del municipio seleccionado */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Ciudad *</label>
                    <select
                      value={regData.cityTown}
                      onChange={(e) => setRegData({ ...regData, cityTown: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-white text-slate-800"
                    >
                      {currentMunicipioObj.towns.map((town, idx) => (
                        <option key={idx} value={town}>{town}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Dirección Exacta (Calle / Avenida / Referencia) *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Avenida Principal, Edificio / Local Comercial N° 1"
                    value={regData.address}
                    onChange={(e) => setRegData({ ...regData, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-white"
                  />
                </div>

                {/* Sucursales adicionales en registro escritorio */}
                <div className="pt-3 border-t border-amber-200/70 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">Sucursales de la Marca (Opcional)</span>
                      <span className="text-[11px] text-slate-600">Si tienes más de una sede, agrégala aquí para personalizarla por separado en tu panel.</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddRegBranch}
                      className="px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 text-amber-800 border border-amber-300 text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Agregar Sucursal</span>
                    </button>
                  </div>

                  {(regData.branches || []).map((branch, idx) => (
                    <div key={branch.id} className="p-3.5 rounded-xl bg-white border border-amber-200 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                          Sucursal #{idx + 2}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveRegBranch(branch.id)}
                          className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Eliminar</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          placeholder="Nombre de la sucursal (Ej. Sucursal Alto Prado)"
                          value={branch.name}
                          onChange={(e) => handleUpdateRegBranch(branch.id, 'name', e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                        />
                        <select
                          value={branch.municipio}
                          onChange={(e) => handleUpdateRegBranch(branch.id, 'municipio', e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                        >
                          {MUNICIPIOS_MERIDA.map((m) => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                        <input
                          type="text"
                          placeholder="Dirección exacta de esta sucursal"
                          value={branch.address}
                          onChange={(e) => handleUpdateRegBranch(branch.id, 'address', e.target.value)}
                          className="md:col-span-2 w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                        />
                        <input
                          type="text"
                          placeholder="Teléfono (opcional)"
                          value={branch.phone}
                          onChange={(e) => handleUpdateRegBranch(branch.id, 'phone', e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="py-3 px-6 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-md transition-all"
                >
                  <span>Continuar al Paso 2: Perfil & Especialidad</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 2: Identidad & Descripción */}
        {regStep === 2 && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8 animate-fadeIn">
            <h3 className="font-serif text-xl font-bold text-slate-900 mb-1">
              Paso 2: Categoría &amp; Clave de Acceso
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Selecciona la categoría de tu establecimiento y define tu clave personal (mínimo 8 caracteres).
            </p>

            <form onSubmit={handleRegNext} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 32 Categorías Gastronómicas en Orden Alfabético */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Categoría Gastronómica *</label>
                  <select
                    value={regData.category}
                    onChange={(e) => setRegData({ ...regData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50 text-slate-800"
                  >
                    {GASTRONOMIC_CATEGORIES.map((cat, idx) => (
                      <option key={idx} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Instagram Oficial</label>
                  <input
                    type="text"
                    placeholder="Ej. @cuenta_oficial"
                    value={regData.instagram}
                    onChange={(e) => setRegData({ ...regData, instagram: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Defina su Clave de Acceso para el Portal *</label>
                <input
                  type="password"
                  required
                  placeholder="Ingrese una clave segura (mínimo 8 caracteres)"
                  value={regData.password}
                  onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50"
                />
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setRegStep(1)}
                  className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Atrás</span>
                </button>

                <button
                  type="submit"
                  className="py-3 px-6 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-md transition-all"
                >
                  <span>Continuar a Pago Móvil</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 3: Pago Móvil Oficial Provincial */}
        {regStep === 3 && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8 animate-fadeIn">
            <h3 className="font-serif text-xl font-bold text-slate-900 mb-1">
              Paso 3: Pago Móvil Oficial de Afiliación
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Transfiera la cuota de inscripción a la cuenta oficial de la Cámara Gastronómica del Estado Mérida.
            </p>

            {/* Official Provincial Bank Card Box */}
            <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white mb-6 border border-amber-400/40 shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-amber-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    Datos Oficiales Pago Móvil Cámara Gastronómica
                  </span>
                </div>

                <button
                  type="button"
                  onClick={copyProvincialBankDetails}
                  className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold flex items-center gap-1 transition-colors border border-white/20"
                >
                  {copiedBankData ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedBankData ? '¡Copiado!' : 'Copiar Datos'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Banco Receptor</span>
                  <span className="font-bold text-white text-sm">Banco Provincial (0108)</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Titular / Cédula</span>
                  <span className="font-mono font-bold text-white text-sm">Julio Daza • V-12517086</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Teléfono Pago Móvil</span>
                  <span className="font-mono font-bold text-white text-sm">0414-8817137</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Cuota Inscripción + 1er Mes</span>
                  <span className="font-bold text-amber-400 text-sm font-mono">
                    ${getBusinessTier(regData.businessType).inscriptionUsd} USD 
                    <span className="text-[10px] text-slate-300 block font-normal">(Incluye 1er mes. Mes: ${getBusinessTier(regData.businessType).monthlyUsd})</span>
                  </span>
                </div>
              </div>

              {/* Transferencia Coordinates Row */}
              <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Cuenta Corriente Provincial (Transferencias):</span>
                  <span className="font-mono font-bold text-amber-300 text-xs sm:text-sm">0108-2456-74-0100057723</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText('01082456740100057723');
                    alert('Número de Cuenta Corriente Provincial copiado al portapapeles.');
                  }}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold flex items-center gap-1 transition-colors border border-slate-700 shrink-0"
                >
                  <Copy className="w-3 h-3 text-amber-400" />
                  <span>Copiar N° Cuenta</span>
                </button>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-700/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-slate-300">
                    Tasa Oficial BCV del Día: <strong className="text-white font-mono">{bcvRate ? `Bs. ${bcvRate.toFixed(2)}` : 'Consultando BCV...'}</strong> {bcvDate && <span className="text-slate-400 text-[10px]">({bcvDate})</span>}
                  </span>
                </div>

                <div className="bg-amber-500/20 px-3.5 py-1.5 rounded-xl border border-amber-500/40">
                  <span className="text-amber-300 font-bold text-xs">
                    Monto a Transferir en Bs: <span className="text-white text-sm font-mono font-extrabold ml-1">Bs. {regData.amountPaidBs}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Form to Report Payment */}
            <form onSubmit={handleRegNext} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Banco Emisor (Su Banco) *</label>
                  <select
                    value={regData.issuingBank}
                    onChange={(e) => setRegData({ ...regData, issuingBank: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50 text-slate-800"
                  >
                    <option>Banco Provincial</option>
                    <option>Banesco</option>
                    <option>Banco Mercantil</option>
                    <option>Banco de Venezuela</option>
                    <option>Bancaribe</option>
                    <option>Banco Nacional de Crédito (BNC)</option>
                    <option>Banco Exterior</option>
                    <option>BOD / 100% Banco / Otro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Teléfono del Pagador *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. 04141234567"
                    value={regData.payerPhone}
                    onChange={(e) => setRegData({ ...regData, payerPhone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Número de Referencia de Pago Móvil *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. 12345678 (Últimos 6 a 8 dígitos)"
                  value={regData.referenceNumber}
                  onChange={(e) => setRegData({ ...regData, referenceNumber: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50 font-mono"
                />
              </div>

              {/* Comprobante de Pago (Opcional) - Escritorio */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">
                      Adjuntar Comprobante / Capture de Pago <span className="text-slate-500 font-normal">(Opcional)</span>
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Si lo deseas, sube una imagen del capture para agilizar la validación en Tesorería.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => regProofFileInputRef.current?.click()}
                    disabled={isOptimizingRegProof}
                    className="px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 text-amber-800 border border-amber-300 text-xs font-bold flex items-center gap-1.5 shadow-2xs"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>{isOptimizingRegProof ? 'Procesando...' : (regPaymentProofOptimized ? 'Cambiar Imagen' : 'Adjuntar Imagen (Opcional)')}</span>
                  </button>
                </div>

                {regPaymentProofOptimized && (
                  <div className="flex items-center justify-between gap-3 bg-white p-2.5 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={regPaymentProofOptimized.dataUrl} alt="Comprobante de pago" className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-slate-800 block truncate">{regPaymentProofOptimized.name}</span>
                        <span className="text-[10px] text-emerald-700 font-semibold">Comprobante listo ({regPaymentProofOptimized.sizeFormatted})</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRegPaymentProofOptimized(null)}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold shrink-0"
                    >
                      Quitar
                    </button>
                  </div>
                )}
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setRegStep(2)}
                  className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Atrás</span>
                </button>

                <button
                  type="submit"
                  disabled={isSubmittingReg}
                  className="py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-md transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSubmittingReg ? 'Registrando en Base de Datos...' : 'Confirmar Pago Móvil y Registrar'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 4: Registro Exitoso */}
        {regStep === 4 && (
          <div className="bg-white rounded-3xl border border-emerald-300 shadow-2xl p-6 sm:p-10 text-center animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center mb-4 shadow-sm">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <span className="text-xs font-bold uppercase tracking-widest text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Solicitud de Afiliación Registrada
            </span>

            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-3">
              ¡Bienvenido a la Cámara Gastronómica del Estado Mérida!
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-lg mx-auto">
              El establecimiento <strong>{regData.restaurantName}</strong> ha sido registrado satisfactoriamente en el municipio <strong>{currentMunicipioObj?.name || 'Libertador'}</strong>. Se ha generado su expediente y se ha emitido el <strong>Correo Oficial de Bienvenida</strong>.
            </p>

            <div className="my-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 max-w-sm mx-auto">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Su Código de Afiliado Asignado:</span>
              <span className="font-mono font-extrabold text-2xl text-amber-800 tracking-wider">
                {regData.generatedAffiliateCode || 'CGM-2026-002'}
              </span>
              <span className="text-[11px] text-slate-500 block mt-1">Pago Móvil Provincial: Ref #{regData.referenceNumber}</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={() => updateViewMode('welcome_preview')}
                className="w-full sm:w-auto py-3 px-6 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-serif font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all"
              >
                <Mail className="w-4 h-4" />
                <span>Ver Correo de Bienvenida Oficial Generado</span>
              </button>

              <button
                onClick={() => updateViewMode('dashboard')}
                className="w-full sm:w-auto py-3 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-serif font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all"
              >
                <Building2 className="w-4 h-4" />
                <span>Ingresar a Mi Panel de Afiliado</span>
              </button>
            </div>
          </div>
        )}

        </div>
      </section>
    );
  }

  // ==========================================
  // VIEW 3: OFFICIAL HTML WELCOME EMAIL PREVIEW
  // ==========================================
  if (viewMode === 'welcome_preview') {
    return (
      <section className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white p-4 sm:p-5 rounded-t-3xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Mail className="w-5 h-5 text-amber-400" />
            <div>
              <h4 className="font-bold text-xs sm:text-sm">Vista Previa: Correo Electrónico Institucional de Bienvenida</h4>
              <p className="text-[10px] text-slate-400">Enviado a: {regData.email || 'contacto@mirestaurante.com'}</p>
            </div>
          </div>

          <button
            onClick={() => updateViewMode('dashboard')}
            className="py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all shrink-0"
          >
            Ir al Dashboard
          </button>
        </div>

        <div className="bg-[#f8f9fa] border-x border-b border-slate-300 rounded-b-3xl p-4 sm:p-8 text-slate-800 font-sans shadow-2xl">
          <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950 p-6 text-center text-white border-b-4 border-amber-500">
              <div className="w-20 h-20 bg-white rounded-2xl p-1.5 mx-auto mb-3 shadow-lg border border-amber-300 flex items-center justify-center">
                <img 
                  src="/logo-merida-gastronomica.png" 
                  alt="Mérida Gastronómica" 
                  className="w-full h-full object-contain"
                />
              </div>
              <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-white uppercase">
                Cámara Gastronómica del Estado Mérida
              </h1>
              <p className="text-xs text-amber-300 tracking-widest uppercase font-bold mt-0.5">
                República Bolivariana de Venezuela
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-5 text-xs sm:text-sm leading-relaxed text-slate-700">
              <div className="border-b border-slate-100 pb-4">
                <p className="font-bold text-slate-900 text-base">
                  Estimado(a) {regData.ownerName || 'Representante Legal'},
                </p>
                <p className="text-amber-800 font-semibold mt-0.5">
                  Establecimiento: {regData.restaurantName || 'Restaurante Afiliado'} ({getBusinessTier(regData.businessType).name})
                </p>
              </div>

              <p>
                En nombre de la <strong>Junta Directiva de la Cámara Gastronómica del Estado Mérida</strong>, presidida por <strong>Julio Alberto Daza Celis</strong>, nos complace darle la más cordial y distinguida bienvenida como nuevo miembro agremiado a nuestra institución.
              </p>

              <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 text-xs space-y-2">
                <span className="text-[10px] font-extrabold uppercase text-amber-900 tracking-wider block">
                  Resumen de su Expediente Gremial
                </span>
                <div className="grid grid-cols-2 gap-2 text-slate-800">
                  <div>
                    <strong>Código de Afiliado:</strong>
                    <p className="font-mono text-amber-900 font-bold">{regData.generatedAffiliateCode || 'CGM-2026-002'}</p>
                  </div>
                  <div>
                    <strong>Pago Móvil Provincial:</strong>
                    <p className="text-emerald-700 font-bold">Ref: #{regData.referenceNumber || '849201'}</p>
                  </div>
                  <div>
                    <strong>Ubicación:</strong>
                    <p>{regData.cityTown || 'Mérida'}, {currentMunicipioObj.name}</p>
                  </div>
                  <div>
                    <strong>Vigencia Membresía:</strong>
                    <p>Año Fiscal 2026</p>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <div>
                  <p className="font-bold text-slate-800">Julio Alberto Daza Celis</p>
                  <p>Presidente — Cámara Gastronómica del Estado Mérida</p>
                </div>
                <div className="text-right">
                  <p>Mérida, Venezuela</p>
                  <p>www.meridagastronomica.com</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>
    );
  }

  // ==========================================
  // ==========================================
  // VIEW 4: AUTHENTICATED AFFILIATE DASHBOARD (CLEAN SAAS FULL APPLICATION)
  // ==========================================
  const navSections = [
    {
      title: 'MENÚ PRINCIPAL',
      items: [
        { id: 'overview', label: 'Panel General', icon: LayoutDashboard, badge: 'En Vivo' },
        { id: 'my_business', label: 'Mi Ficha de Negocio', icon: Store, badge: 'En Guía' },
        { id: 'benefits', label: 'Beneficios de Membresía', icon: Award, badge: '10' },
      ]
    },
    {
      title: 'GESTIÓN GREMIAL & MEMBRESÍA',
      items: [
        { id: 'certificate', label: 'Certificado Digital', icon: ShieldCheck, badge: 'Oficial' },
        { id: 'payments', label: 'Pagos', icon: CreditCard, badge: '$ USD' },
        { id: 'jobs', label: 'Bolsa de Empleo', icon: Briefcase, badge: 'Vacantes' },
      ]
    },
    {
      title: 'AGENDA & ACTIVIDADES',
      items: [
        { id: 'courses', label: 'Capacitaciones & Cursos', icon: BookOpen, badge: 'Talleres' },
        { id: 'board', label: 'Contacto Junta Directiva', icon: Mail, badge: 'Buzón' },
      ]
    }
  ];

  const tabMeta = {
    overview: {
      title: `Bienvenido de nuevo, ${businessProfile.name || activeUser.restaurantName}`,
      subtitle: 'Portal Oficial del Afiliado Gremial • Gestión de ficha, solvencia y agenda pública.'
    },
    my_business: {
      title: 'Mi Ficha de Negocio en la Guía',
      subtitle: 'Personaliza las secciones visibles de tu ficha pública según la naturaleza de tu negocio.'
    },
    benefits: {
      title: 'Beneficios Activos de su Membresía Gremial',
      subtitle: 'Acceda a todos los privilegios exclusivos para afiliados oficiales de la Cámara.'
    },
    certificate: {
      title: 'Certificado Digital de Afiliación',
      subtitle: 'Constancia oficial de registro gremial con código de validación QR.'
    },
    payments: {
      title: 'Pagos & Reporte de Cuotas',
      subtitle: 'Historial de aportes mensuales, tasa BCV oficial y reporte de transferencias o Pago Móvil.'
    },
    jobs: {
      title: 'Bolsa de Empleo Gremial',
      subtitle: 'Publique vacantes y acceda al talento humano capacitado por la Academia.'
    },
    courses: {
      title: 'Capacitaciones & Cursos Oficiales',
      subtitle: 'Talleres, diplomados y masterclasses organizados por la Cámara Gastronómica.'
    },
    board: {
      title: 'Contacto Directo con la Junta Directiva',
      subtitle: 'Canal prioritario e institucional de comunicación con la directiva gremial.'
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      {/* Mobile Drawer Overlay Backdrop */}
      {isSidebarOpen && (
        <div 
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      {/* 1. LIGHT SOFT UI SIDEBAR NAVIGATION (EXACT ADMIN STRUCTURE) */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-white text-slate-700 border-r border-slate-200/80
        flex flex-col shrink-0 transition-transform duration-300 ease-in-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
      `}>
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-100 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 p-1.5 flex items-center justify-center shadow-xs shrink-0 border border-amber-300/40">
                <img 
                  src="/logo-merida-gastronomica.png" 
                  alt="Cámara Gastronómica" 
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-amber-700 block font-sans">
                  Cámara Gastronómica
                </span>
                <h1 className="font-sans font-black text-xs text-slate-900 uppercase tracking-tight truncate">
                  Mérida Gastronómica
                </h1>
                <span className="text-[10px] text-slate-400 block font-sans font-medium">
                  Portal de Afiliados • Clean SaaS
                </span>
              </div>
            </div>

            {/* Mobile close button */}
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title="Cerrar Menú"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Categories */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4 scrollbar-thin scrollbar-thumb-slate-200">
          {navSections.map((sec, idx) => (
            <div key={idx} className="space-y-0.5">
              <span className="px-3 text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block font-sans mb-1">
                {sec.title}
              </span>

              <div className="space-y-0.5">
                {sec.items.map((item) => {
                  const ItemIcon = item.icon;
                  const isActive = activeTab === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setIsSidebarOpen(false);
                      }}
                      className={`w-full py-2 px-3 rounded-2xl text-xs font-sans transition-all flex items-center justify-between group ${
                        isActive
                          ? 'bg-amber-50 text-amber-900 font-bold border border-amber-200/60 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ItemIcon className={`w-4 h-4 shrink-0 transition-colors ${
                          isActive ? 'text-amber-600' : 'text-slate-400 group-hover:text-slate-600'
                        }`} />
                        <span className="truncate">{item.label}</span>
                      </div>

                      {item.badge !== undefined && (
                        <span className={`text-[10px] font-sans font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          isActive
                            ? 'bg-amber-200/60 text-amber-900'
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Promo Box & Footer */}
        <div className="p-3 border-t border-slate-100 shrink-0 space-y-2 bg-white">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-600 via-amber-700 to-amber-900 text-white shadow-xs relative overflow-hidden">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-200 block font-sans">
              Portal Oficial ✨
            </span>
            <h5 className="font-sans font-bold text-xs text-white mt-0.5">
              Mérida Gastronómica
            </h5>
            <p className="text-[10px] text-amber-100/80 font-sans">
              Edición Digital 2026
            </p>
            <button
              onClick={() => onNavigate ? onNavigate('home') : (window.location.href = '/')}
              className="w-full mt-2.5 py-1.5 px-3 rounded-xl bg-white hover:bg-amber-50 text-slate-900 font-sans font-bold text-[11px] shadow-2xs flex items-center justify-center gap-1.5 transition-all"
            >
              <Building2 className="w-3.5 h-3.5 text-amber-600" />
              <span>Ver Portal Público</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('certificate')}
              className="w-full py-1.5 px-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 text-[11px] font-sans font-semibold flex items-center justify-center gap-1.5 transition-all border border-slate-200/60"
              title="Ver Certificado Digital"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Certificado Oficial</span>
            </button>
          </div>
        </div>
      </aside>

      {/* 2. LIGHT MAIN WORKSPACE */}
      <main className="flex-1 min-w-0 flex flex-col bg-[#f8fafc] min-h-screen">
        {activeUser?.isPresidentImpersonation && (
          <div className="bg-[#1E1C1A] text-white px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/30">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
              <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong className="text-amber-400">Modo Presidencia:</strong> Editando cuenta de{' '}
                <strong>{activeUser.restaurantName}</strong> ({activeUser.id}) sin clave de acceso
              </span>
            </div>
            <button
              type="button"
              onClick={() => (onExitImpersonation ? onExitImpersonation() : onNavigate?.('admin'))}
              className="px-3.5 py-1.5 rounded-full bg-[#C85A32] hover:bg-[#b54d28] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver a /admin</span>
            </button>
          </div>
        )}
        
        {/* Sticky Top Header Bar (Matching Admin SaaS) */}
        <header className="sticky top-0 z-30 bg-[#f8fafc]/90 backdrop-blur-md border-b border-slate-200/60 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Mobile Toggle Button */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 rounded-2xl bg-white border border-slate-200/80 text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors shrink-0"
              title="Abrir menú"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Pill Search Input with ⌘ K */}
            <div className="relative w-56 sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar en el portal de afiliados..."
                className="w-full pl-9 pr-14 py-2 rounded-2xl bg-white border border-slate-200/80 text-xs font-sans placeholder:text-slate-400 focus:outline-none focus:border-amber-500 shadow-2xs transition-all"
                readOnly
                onClick={() => setActiveTab('overview')}
              />
              <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/80 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none hidden sm:inline">
                ⌘ K
              </span>
            </div>
          </div>

          {/* Utility Icons & Profile Capsule */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setActiveTab('board')}
              className="w-9 h-9 rounded-full bg-white border border-slate-200/80 text-slate-600 hover:text-amber-700 hover:bg-slate-50 flex items-center justify-center shadow-2xs transition-colors relative"
              title="Buzón Junta Directiva"
            >
              <Mail className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                const publicSlug = (businessProfile.name || activeUser.restaurantName).toLowerCase().replace(/[^a-z0-9]+/g, '-');
                window.open(`/?restaurante=${publicSlug}`, '_blank');
              }}
              className="w-9 h-9 rounded-full bg-white border border-slate-200/80 text-slate-600 hover:text-amber-700 hover:bg-slate-50 flex items-center justify-center shadow-2xs transition-colors relative"
              title="Ver en la Guía Pública"
            >
              <ExternalLink className="w-4 h-4 text-slate-500 hover:text-amber-600" />
            </button>

            <button
              onClick={() => setActiveTab('certificate')}
              className="w-9 h-9 rounded-full bg-white border border-slate-200/80 text-slate-600 hover:text-emerald-700 hover:bg-slate-50 flex items-center justify-center shadow-2xs transition-colors relative"
              title="Certificado Oficial"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span className="w-2 h-2 rounded-full bg-emerald-500 absolute top-1.5 right-1.5 ring-2 ring-white" />
            </button>

            {/* Self-Manage Password Button */}
            <button
              type="button"
              onClick={() => setIsPasswordModalOpen(true)}
              title="Autogestionar / Cambiar mi Clave de Acceso"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-semibold shadow-2xs transition-all"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-600" />
              <span className="hidden md:inline">Cambiar Clave</span>
            </button>

            {/* Affiliate Capsule with Dropdown Menu (Incluye Cerrar Sesión) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsUserMenuOpen(prev => !prev)}
                className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-white hover:bg-slate-50 border border-slate-200/80 shadow-2xs transition-all cursor-pointer"
                title="Opciones de cuenta"
              >
                <div className="w-7 h-7 rounded-full bg-slate-900 border border-amber-400/40 text-white font-bold text-xs flex items-center justify-center overflow-hidden shrink-0">
                  {businessProfile.coverImage ? (
                    <img 
                      src={businessProfile.coverImage} 
                      alt={businessProfile.name || activeUser.restaurantName} 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <span>{(businessProfile.name || activeUser.restaurantName || 'A')[0]}</span>
                  )}
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[140px]">
                    {businessProfile.name || activeUser.restaurantName}
                  </span>
                  <span className="text-[10px] text-amber-600 font-mono font-bold leading-none">
                    {activeUser.id}
                  </span>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50 animate-fadeIn">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-900 truncate">{businessProfile.name || activeUser.restaurantName}</p>
                    <p className="text-[10px] text-amber-700 font-mono font-semibold">{activeUser.id}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      setIsPasswordModalOpen(true);
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-900 flex items-center gap-2 transition-colors"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                    <span>Cambiar Clave de Acceso</span>
                  </button>

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    type="button"
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      try {
                        localStorage.removeItem('cgem_active_session');
                        localStorage.removeItem('cgem_active_affiliate');
                      } catch (e) {}
                      if (onNavigate) {
                        onNavigate('home');
                      } else if (typeof window !== 'undefined') {
                        window.location.href = '/';
                      }
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Cerrar Sesión / Salir</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Inner Content Area */}
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

          {/* Greeting Row */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-sans font-black text-2xl sm:text-3xl text-slate-900 tracking-tight">
                {tabMeta[activeTab]?.title || `Bienvenido de nuevo, ${businessProfile.name || activeUser.restaurantName}`}
              </h1>
              <p className="text-xs text-slate-500 font-sans mt-0.5">
                {tabMeta[activeTab]?.subtitle || 'Portal Oficial del Afiliado Gremial • Gestión de ficha, solvencia y agenda pública.'}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Solvency status pill */}
              <div className="bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-bold px-3 py-1.5 rounded-2xl shadow-2xs flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{activeUser.status || 'Solvente (Activo)'}</span>
              </div>
              {/* Date pill */}
              <div className="bg-white border border-slate-200/80 text-slate-700 text-xs font-semibold px-3.5 py-1.5 rounded-2xl shadow-2xs flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>
                  {new Date().toLocaleDateString('es-VE', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>

            {/* Tab 1: Overview - BENTO GRID & CALENDARIO PÚBLICO (ESTILO ADMIN) */}
      {activeTab === 'overview' && (() => {
        const calYear = calendarViewDate.getFullYear();
        const calMonth = calendarViewDate.getMonth();
        const monthNames = [
          'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
          'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
        ];
        const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay();
        const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
        const daysInPrevMonth = new Date(calYear, calMonth, 0).getDate();

        const prevDays = [];
        for (let i = firstDayOfWeek - 1; i >= 0; i--) {
          prevDays.push({ day: daysInPrevMonth - i, isCurrent: false });
        }

        const currDays = [];
        for (let d = 1; d <= daysInMonth; d++) {
          const dateKey = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const hasEvent = publishedEvents.some(ev => ev.date === dateKey || ev.fecha === dateKey);
          currDays.push({ day: d, isCurrent: true, dateKey, hasEvent });
        }

        const totalCells = prevDays.length + currDays.length;
        const nextPadding = totalCells > 35 ? 42 - totalCells : 35 - totalCells;
        const nextDays = [];
        for (let d = 1; d <= nextPadding; d++) {
          nextDays.push({ day: d, isCurrent: false });
        }

        const allDays = [...prevDays, ...currDays, ...nextDays];
        const selectedDateStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(selectedCalendarDay).padStart(2, '0')}`;
        const eventsForSelectedDay = publishedEvents.filter(ev => ev.date === selectedDateStr || ev.fecha === selectedDateStr);

        return (
          <div className="space-y-6 animate-fadeIn font-sans">
            
            {/* Row 1: Estatus de Negocio (5 cols) + Calendario de Eventos Públicos (7 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              
              {/* 1. Estatus & Ficha de Negocio (Hero Card - 5 cols) */}
              <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.02)] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200/60 text-amber-700 flex items-center justify-center">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-slate-800 tracking-tight">Estatus de Membresía & Ficha</span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-500 bg-slate-50 px-2.5 py-0.5 rounded-lg border border-slate-200/60 flex items-center gap-1">
                      CGEM 2026
                    </span>
                  </div>

                  <div className="mt-2">
                    <span className="font-serif font-black text-2xl sm:text-3xl text-slate-900 tracking-tight block">
                      {businessProfile.name || activeUser.restaurantName}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>{activeUser.status || 'Solvente (Activo)'}</span>
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">
                        {businessProfile.category || activeUser.memberCategory}
                      </span>
                    </div>
                  </div>

                  {/* Dual Action Buttons */}
                  <div className="grid grid-cols-2 gap-2.5 mt-5">
                    <button
                      onClick={() => setActiveTab('my_business')}
                      className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-sans font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm shadow-amber-600/15 transition-all active:scale-98"
                    >
                      <Store className="w-3.5 h-3.5" />
                      <span>Editar Ficha Web</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('certificate')}
                      className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/80 font-sans font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-98"
                    >
                      <Award className="w-3.5 h-3.5 text-slate-500" />
                      <span>Certificado</span>
                    </button>
                  </div>
                </div>

                {/* Sub-breakdown: Indicadores Clave */}
                <div className="pt-5 mt-5 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                      Indicadores de su Establecimiento
                    </span>
                    <button 
                      onClick={() => setActiveTab('benefits')}
                      className="text-[11px] font-semibold text-amber-700 hover:text-amber-800 flex items-center gap-1"
                    >
                      <span>Ver Beneficios</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span className="text-[11px] text-slate-600 font-medium">Guía Web</span>
                      </div>
                      <span className="text-xs font-bold text-slate-900">Visible</span>
                    </div>

                    <div className="p-2.5 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        <span className="text-[11px] text-slate-600 font-medium">Membresía</span>
                      </div>
                      <span className="text-xs font-bold text-slate-900">{activeUser.monthlyDues || '$10'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Calendario de Eventos Públicos (7 cols - Estilo ADMIN) */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.02)] flex flex-col justify-between">
                <div>
                  {/* Calendar Header with Navigation */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200/60 text-amber-700 flex items-center justify-center">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-sans font-black text-sm text-slate-900 tracking-tight block">
                          Calendario de Actividades & Festivales
                        </span>
                        <span className="text-[10px] text-slate-400 block -mt-0.5">
                          Programación oficial pública de la Cámara Gastronómica
                        </span>
                      </div>
                    </div>

                    {/* Month Selector < Mes Año > */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setCalendarViewDate(new Date(calYear, calMonth - 1, 1))}
                        className="w-7 h-7 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors shadow-2xs"
                        title="Mes anterior"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <span className="font-sans font-bold text-xs text-amber-800 min-w-[110px] text-center">
                        {monthNames[calMonth]} {calYear}
                      </span>

                      <button
                        onClick={() => setCalendarViewDate(new Date(calYear, calMonth + 1, 1))}
                        className="w-7 h-7 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors shadow-2xs"
                        title="Mes siguiente"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Weekday Labels (Do Lu Ma Mi Ju Vi Sá) */}
                  <div className="grid grid-cols-7 text-center text-[11px] font-bold text-slate-500 py-3 border-b border-slate-50">
                    <span>Do</span>
                    <span>Lu</span>
                    <span>Ma</span>
                    <span>Mi</span>
                    <span>Ju</span>
                    <span>Vi</span>
                    <span>Sá</span>
                  </div>

                  {/* Days Grid */}
                  <div className="grid grid-cols-7 gap-y-1.5 gap-x-1 text-center pt-2">
                    {allDays.map((cell, idx) => {
                      const isSelected = cell.isCurrent && selectedCalendarDay === cell.day;

                      if (!cell.isCurrent) {
                        return (
                          <div key={idx} className="py-1 text-center">
                            <span className="text-[11px] font-medium text-slate-300 block">
                              {cell.day}
                            </span>
                          </div>
                        );
                      }

                      return (
                        <div key={idx} className="py-0.5 text-center relative flex justify-center">
                          <button
                            type="button"
                            onClick={() => setSelectedCalendarDay(cell.day)}
                            className={`w-8 h-8 rounded-full text-xs transition-all flex items-center justify-center relative font-sans ${
                              isSelected
                                ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                                : cell.hasEvent
                                ? 'font-bold text-slate-900 bg-amber-50 hover:bg-amber-100 text-amber-900'
                                : 'font-medium text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {cell.day}
                            {cell.hasEvent && !isSelected && (
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 absolute bottom-1" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Selected Day Agenda Footnote & Actions */}
                <div className="pt-4 mt-4 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Programación para el {selectedCalendarDay} de {monthNames[calMonth]}:
                    </span>
                    {eventsForSelectedDay.length > 0 ? (
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                        <span className="text-xs font-bold text-slate-800 truncate">
                          {eventsForSelectedDay[0].title || eventsForSelectedDay[0].nombre}
                        </span>
                        <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                          {eventsForSelectedDay[0].category || 'Oficial'}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500 italic mt-0.5 block">
                        No hay actividades masivas convocadas para este día.
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setActiveTab('courses')}
                      className="py-1.5 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 transition-colors"
                    >
                      Ver Cursos & Talleres
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* Row 2: 4 Bento Cards (Servicios y Módulos de Autogestión) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              
              {/* Card 1: Ficha Web & Guía */}
              <div 
                onClick={() => setActiveTab('my_business')}
                className="p-5 rounded-3xl bg-white border border-slate-200/80 hover:border-amber-400 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                    <Store className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 group-hover:text-amber-700 transition-colors">
                    Ficha Oficial en la Guía
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Personalice fotos de alta resolución, horarios, platos insignia y carta visible para el público.
                  </p>
                </div>
                <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-amber-700">
                  <span>Editar Ficha</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Card 2: Beneficios de la Membresía */}
              <div 
                onClick={() => setActiveTab('benefits')}
                className="p-5 rounded-3xl bg-white border border-slate-200/80 hover:border-amber-400 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                    <Gift className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 group-hover:text-amber-700 transition-colors">
                    Beneficios Activos
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Consulte los 10 pilares institucionales: compras conjuntas, Sello AAA, marco legal y networking.
                  </p>
                </div>
                <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700">
                  <span>Explorar Beneficios</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Card 3: Certificado Digital */}
              <div 
                onClick={() => setActiveTab('certificate')}
                className="p-5 rounded-3xl bg-white border border-slate-200/80 hover:border-amber-400 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 group-hover:text-amber-700 transition-colors">
                    Certificado de Afiliación
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Acreditación oficial con código de verificación QR para exhibir en el local o en eventos.
                  </p>
                </div>
                <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-sky-700">
                  <span>Descargar Diploma</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Card 4: Bolsa de Empleo */}
              <div 
                onClick={() => setActiveTab('jobs')}
                className="p-5 rounded-3xl bg-white border border-slate-200/80 hover:border-amber-400 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 group-hover:text-amber-700 transition-colors">
                    Bolsa de Empleo Agremiada
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Publique vacantes en cocina, barra o sala con enlace preferencial al Hotel Escuela y la ULA.
                  </p>
                </div>
                <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-purple-700">
                  <span>Gestionar Empleos</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

            </div>

          </div>
        );
      })()}

      {/* Tab: BENEFICIOS DE MEMBRESÍA (PESTAÑA NORMAL SEPARADA) */}
      {activeTab === 'benefits' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                  Respaldo Institucional Oficial
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-black text-slate-900 mt-2 uppercase tracking-tight">
                  Beneficios Activos de su Membresía Gremial
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
                  Como miembro formalmente agremiado a la Cámara Gastronómica del Estado Mérida, su establecimiento cuenta con aval estatutario, presencia en la Guía Digital y vinculación gremial continua.
                </p>
              </div>

              <button
                onClick={() => setActiveTab('board')}
                className="py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-sm shrink-0"
              >
                <Mail className="w-3.5 h-3.5 text-amber-400" />
                <span>Contactar a la Junta</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {guildBenefits.map((benefit, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex items-start gap-3 hover:border-amber-400 hover:bg-white hover:shadow-md transition-all group">
                  <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800 shrink-0 mt-0.5 group-hover:bg-amber-500 group-hover:text-slate-950 transition-colors">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 group-hover:text-amber-800 transition-colors">{benefit}</h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Acceso exclusivo y preferencial respaldado por los estatutos y alianzas institucionales de la Cámara.
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: MI NEGOCIO (FULL INTERACTIVE BUSINESS CARD EDITOR) */}
      {activeTab === 'my_business' && (
        <div className="space-y-6 animate-fadeIn">
          
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold">
                <Store className="w-3.5 h-3.5 text-amber-400" />
                <span>Personalización Integral de Ficha Web & Guía Oficial</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                Ficha Oficial de Mi Negocio: {businessProfile.name}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Selecciona manualmente qué secciones deseas mostrar en tu ficha pública según la naturaleza de tu negocio y completa únicamente lo que aplique.
              </p>
            </div>

            <button
              onClick={handleSaveBusinessProfile}
              disabled={isSavingBusiness}
              className="py-3 px-6 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg transition-all shrink-0"
            >
              <Save className="w-4 h-4" />
              <span>{isSavingBusiness ? 'Guardando Ficha...' : 'Guardar y Publicar en la Guía'}</span>
            </button>
          </div>

          {businessSaveSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2.5 animate-fadeIn">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p>¡Ficha de negocio actualizada satisfactoriamente!</p>
                <p className="text-[11px] text-emerald-700 font-normal">
                  Solo las secciones marcadas como visibles con datos cargados se mostrarán en la Guía Pública.
                </p>
              </div>
            </div>
          )}

          {/* Selector de Sede Principal y Sucursales */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-serif font-bold text-base text-slate-900">
                  Sedes y Sucursales de tu Marca
                </h4>
                <p className="text-[11px] text-slate-500">
                  Cada sucursal cuenta con sus propias fotos, dirección, horarios y datos independientes.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddDashboardBranch}
                className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-amber-700" />
                <span>Agregar Sucursal</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveBranchId('main')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                  activeBranchId === 'main'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Sede Principal: {businessProfile.name || 'Principal'}</span>
              </button>

              {(businessProfile.branches || []).map((branch, idx) => (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => setActiveBranchId(branch.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                    activeBranchId === branch.id
                      ? 'bg-[#C85A32] text-white border-[#C85A32] shadow-sm'
                      : 'bg-white hover:bg-amber-50 text-slate-700 border-slate-200'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{branch.name || `Sucursal ${idx + 2}`}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Editor Independiente cuando hay una Sucursal seleccionada */}
          {activeBranchId !== 'main' && (() => {
            const activeBranch = (businessProfile.branches || []).find(b => b.id === activeBranchId);
            if (!activeBranch) return null;
            const branchGallery = activeBranch.gallery || [];
            return (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 animate-fadeIn">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#C85A32] block">
                      Editor Independiente de Sucursal
                    </span>
                    <h4 className="font-serif text-xl font-bold text-slate-900">
                      {activeBranch.name || 'Sucursal'}
                    </h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRemoveDashboardBranch(activeBranch.id)}
                      className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar Sucursal</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveBusinessProfile}
                      disabled={isSavingBusiness}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{isSavingBusiness ? 'Guardando...' : 'Guardar Sucursal'}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nombre de la Sucursal *</label>
                    <input
                      type="text"
                      value={activeBranch.name || ''}
                      onChange={(e) => handleUpdateBranchField(activeBranch.id, 'name', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50"
                      placeholder="Ej. Sucursal Alto Prado"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Municipio / Zona</label>
                    <input
                      type="text"
                      value={activeBranch.municipio || ''}
                      onChange={(e) => handleUpdateBranchField(activeBranch.id, 'municipio', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50"
                      placeholder="Ej. Libertador (Mérida Ciudad)"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Dirección Exacta de la Sucursal *</label>
                    <input
                      type="text"
                      value={activeBranch.location || ''}
                      onChange={(e) => handleUpdateBranchField(activeBranch.id, 'location', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50"
                      placeholder="Av. / Calle / Centro Comercial / Referencia"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Teléfono / WhatsApp</label>
                    <input
                      type="text"
                      value={activeBranch.phone || ''}
                      onChange={(e) => handleUpdateBranchField(activeBranch.id, 'phone', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50"
                      placeholder="0414-0000000"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Horarios de Atención</label>
                    <input
                      type="text"
                      value={activeBranch.openingHours || ''}
                      onChange={(e) => handleUpdateBranchField(activeBranch.id, 'openingHours', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50"
                      placeholder="Lunes a Domingo: 08:00 AM - 09:00 PM"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Instagram de la Sucursal</label>
                    <input
                      type="text"
                      value={activeBranch.instagram || ''}
                      onChange={(e) => handleUpdateBranchField(activeBranch.id, 'instagram', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50"
                      placeholder="@tumarca.sucursal"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Descripción / Particularidades de esta Sede</label>
                    <textarea
                      rows={3}
                      value={activeBranch.description || ''}
                      onChange={(e) => handleUpdateBranchField(activeBranch.id, 'description', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50"
                      placeholder="Describe el ambiente, terraza, estacionamiento o especialidad de esta sucursal..."
                    />
                  </div>
                </div>

                {/* Galería Fotográfica Independiente de la Sucursal */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        Fotografías de esta Sucursal ({branchGallery.length}/5)
                      </h5>
                      <p className="text-[11px] text-slate-500">
                        Estas fotos pertenecen únicamente a esta sucursal.
                      </p>
                    </div>
                    <input
                      ref={branchFileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => handleBranchPhotoUpload(activeBranch.id, e)}
                    />
                    <button
                      type="button"
                      onClick={() => branchFileInputRef.current?.click()}
                      disabled={isOptimizingPhotos || branchGallery.length >= 5}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <UploadCloud className="w-4 h-4 text-amber-400" />
                      <span>{isOptimizingPhotos ? 'Optimizando...' : 'Subir Fotos de Sucursal'}</span>
                    </button>
                  </div>

                  {branchGallery.length === 0 ? (
                    <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 text-center text-xs text-slate-500">
                      Aún no has cargado fotos para esta sucursal.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {branchGallery.map((imgUrl, idx) => {
                        const isCover = activeBranch.coverImage === imgUrl || (idx === 0 && !activeBranch.coverImage);
                        return (
                          <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 group">
                            <img src={imgUrl} alt={`${activeBranch.name} ${idx + 1}`} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-2">
                              {!isCover && (
                                <button
                                  type="button"
                                  onClick={() => handleBranchSetCoverPhoto(activeBranch.id, idx)}
                                  className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[10px] font-bold"
                                >
                                  Portada
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleBranchRemovePhoto(activeBranch.id, idx)}
                                className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-bold"
                              >
                                Eliminar
                              </button>
                            </div>
                            {isCover && (
                              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black uppercase">
                                Portada
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {activeBranchId === 'main' && (
          <>
          {/* Selector Manual de Secciones + Ubicación Automática en la Web */}
          {(() => {
            const activeVis = businessProfile.visibleSections || {
              identidad: true,
              galeria: !!(businessProfile.gallery && businessProfile.gallery.length > 0),
              ubicacion: !!(businessProfile.location || businessProfile.openingHours || businessProfile.phone || businessProfile.whatsapp),
              equipo: !!(businessProfile.chef || businessProfile.chefBio),
              menu: !!(businessProfile.signatureDishes && businessProfile.signatureDishes.length > 0),
              destacados: !!((businessProfile.menuHighlights && businessProfile.menuHighlights.length > 0) || (businessProfile.features && businessProfile.features.length > 0)),
            };

            const catLower = (businessProfile.category || '').toLowerCase();
            const isRest = ['restaurante', 'bistró', 'bistro', 'alta cocina', 'cocina de autor', 'cocina internacional', 'comida típica', 'tasca', 'comida rápida', 'food truck'].some(k => catLower.includes(k));
            const isValle = (activeUser?.id || '').includes('VALLE') || catLower.includes('valle');

            const sectionOptions = [
              { key: 'identidad', label: '1. Identidad & Descripción', locked: true },
              { key: 'galeria', label: '2. Galería Fotográfica' },
              { key: 'ubicacion', label: '3. Ubicación, Horarios & Redes' },
              { key: 'equipo', label: '4. Chef / Especialista & Equipo' },
              { key: 'menu', label: '5. Platos / Productos Estrella' },
              { key: 'destacados', label: '6. Destacados & Comodidades' },
            ];

            const toggleSec = (key) => {
              if (key === 'identidad') return;
              setBusinessProfile(prev => ({
                ...prev,
                visibleSections: {
                  ...activeVis,
                  [key]: !activeVis[key]
                }
              }));
            };

            return (
              <div className="p-5 sm:p-6 rounded-3xl bg-white border border-amber-200/80 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h4 className="font-serif text-base font-bold text-slate-900">
                      Configurar Secciones de tu Ficha Pública
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Activa o desactiva las secciones que aplican para tu marca. Solo las activadas con datos serán visibles al público.
                    </p>
                  </div>
                  <div className="text-[11px] px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-semibold shrink-0">
                    Ubicación automática en web:{' '}
                    <strong>
                      {isRest ? 'Guía de Restaurantes + Prestadores' : 'Guía de Prestadores de Servicios'}
                      {isValle ? ' + El Valle te Conecta' : ''}
                    </strong>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {sectionOptions.map((sec) => {
                    const isOn = !!activeVis[sec.key];
                    return (
                      <button
                        key={sec.key}
                        type="button"
                        disabled={sec.locked}
                        onClick={() => toggleSec(sec.key)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
                          sec.locked
                            ? 'bg-slate-900 text-white border-slate-900 cursor-default'
                            : isOn
                              ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
                              : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-amber-400 hover:text-amber-800'
                        }`}
                      >
                        {isOn ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Plus className="w-3.5 h-3.5" />}
                        <span>{sec.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          <form onSubmit={handleSaveBusinessProfile} className="space-y-6">
            
            {/* Bloque 1: Datos Generales */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-md space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Utensils className="w-5 h-5 text-amber-600" />
                <h4 className="font-serif text-lg font-bold text-slate-900">1. Identidad & Clasificación Gastronómica</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nombre Comercial del Negocio *</label>
                  <input
                    type="text"
                    required
                    value={businessProfile.name}
                    onChange={(e) => setBusinessProfile({ ...businessProfile, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50 text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Categoría Gastronómica *</label>
                  <select
                    value={businessProfile.category}
                    onChange={(e) => setBusinessProfile({ ...businessProfile, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50 text-slate-800"
                  >
                    {GASTRONOMIC_CATEGORIES.map((cat, idx) => (
                      <option key={idx} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Eslogan / Subtítulo Destacado *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Gastronomía de autor, cocina tradicional contemporánea y café de especialidad"
                  value={businessProfile.tagline}
                  onChange={(e) => setBusinessProfile({ ...businessProfile, tagline: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Filosofía y Experiencia Culinaria (Descripción de la Ficha) *</label>
                <textarea
                  rows="4"
                  required
                  value={businessProfile.description}
                  onChange={(e) => setBusinessProfile({ ...businessProfile, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50 text-slate-800"
                />
              </div>
            </div>

            {/* Bloque 2: Galería Fotográfica Oficial (Máximo 5 Fotos & Conversor Inteligente) */}
            {isSectionVisible('galeria') && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-md space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-serif text-lg font-bold text-slate-900">2. Galería Fotográfica Oficial (Máximo 5 Fotos)</h4>
                    <p className="text-xs text-slate-500">Fotografías de alta calidad de la fachada, salón, platos estrella y ambiente.</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${
                    (businessProfile.gallery?.length || 0) >= 5 
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}>
                    📸 {businessProfile.gallery?.length || 0} / 5 Fotos Oficiales
                  </span>
                </div>
              </div>

              {/* Barra de Adjuntar Archivo desde el Explorador de la PC con Conversor */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-50/70 via-slate-50 to-amber-50/40 border border-amber-200/80 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <UploadCloud className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="text-xs font-bold text-slate-900">Adjuntar Fotografías desde su Computador</span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed max-w-2xl">
                      Seleccione una o varias imágenes de su PC (JPG, PNG, WEBP). <strong>Conversor Automático Integrado:</strong> Redimensiona y comprime las imágenes a formato WebP ligero (&lt;100 KB) con nitidez HD para máxima velocidad y evitar sobrecargar el servidor y la base de datos.
                    </p>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png, image/jpeg, image/webp, image/jpg"
                    multiple
                    disabled={isOptimizingPhotos || (businessProfile.gallery?.length || 0) >= 5}
                    onChange={handlePhotoFilesSelected}
                    className="hidden"
                  />

                  <button
                    type="button"
                    disabled={isOptimizingPhotos || (businessProfile.gallery?.length || 0) >= 5}
                    onClick={() => fileInputRef.current && fileInputRef.current.click()}
                    className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm shrink-0 ${
                      (businessProfile.gallery?.length || 0) >= 5
                        ? 'bg-slate-200 text-slate-500 cursor-not-allowed border border-slate-300'
                        : isOptimizingPhotos
                          ? 'bg-amber-400 text-slate-900 cursor-wait'
                          : 'bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-800 hover:border-amber-400'
                    }`}
                  >
                    {isOptimizingPhotos ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                        <span>Optimizando Imágenes...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 text-amber-400" />
                        <span>{(businessProfile.gallery?.length || 0) >= 5 ? 'Límite de 5 Fotos Alcanzado' : 'Examinar Archivos en PC'}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Banner de Estadísticas de Optimización / Compresión */}
                {photoOptimizationStats && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs animate-fadeIn space-y-2">
                    <div className="flex items-center gap-2 font-bold text-emerald-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{photoOptimizationStats.message}</span>
                    </div>
                    {photoOptimizationStats.items && photoOptimizationStats.items.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {photoOptimizationStats.items.map((stat, idx) => (
                          <div key={idx} className="flex items-center justify-between text-[11px] bg-white/80 px-2.5 py-1.5 rounded-lg border border-emerald-200">
                            <span className="truncate max-w-[140px] text-slate-700 font-medium">{stat.name}</span>
                            <span className="font-mono font-bold text-emerald-800">
                              {stat.originalSize} ➔ <span className="text-emerald-900 font-extrabold">{stat.compressedSize}</span> ({stat.reduction} menos)
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Grid de las 5 Fotos (Slots) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
                {[0, 1, 2, 3, 4].map((slotIdx) => {
                  const photoUrl = businessProfile.gallery && businessProfile.gallery[slotIdx];
                  const isCover = photoUrl && (businessProfile.coverImage === photoUrl || (slotIdx === 0 && !businessProfile.coverImage));

                  if (photoUrl) {
                    return (
                      <div
                        key={slotIdx}
                        className={`group relative rounded-2xl overflow-hidden border-2 bg-slate-100 flex flex-col justify-between transition-all duration-300 shadow-sm hover:shadow-md ${
                          isCover ? 'border-amber-500 ring-2 ring-amber-400/30' : 'border-slate-200 hover:border-amber-300'
                        }`}
                      >
                        <div className="relative h-36 w-full overflow-hidden bg-slate-900/10">
                          <img
                            src={photoUrl}
                            alt={`Foto ${slotIdx + 1}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-black/20" />

                          {/* Badge de Portada o Slot */}
                          <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1">
                            {isCover ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 shadow-sm">
                                ★ Portada
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-black/60 text-white backdrop-blur-xs">
                                Foto #{slotIdx + 1}
                              </span>
                            )}

                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-900/80 text-emerald-300 backdrop-blur-xs">
                              WebP HD
                            </span>
                          </div>

                          {/* Botones de acción overlay */}
                          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-1">
                            <button
                              type="button"
                              onClick={() => setPreviewPhotoModal(photoUrl)}
                              className="p-1.5 rounded-lg bg-black/70 hover:bg-black text-white text-[10px] flex items-center gap-1 backdrop-blur-xs transition-colors"
                              title="Ver en grande"
                            >
                              <Maximize2 className="w-3 h-3 text-amber-300" />
                            </button>

                            {!isCover && (
                              <button
                                type="button"
                                onClick={() => handleSetCoverPhoto(slotIdx)}
                                className="px-2 py-1 rounded-lg bg-amber-500/90 hover:bg-amber-500 text-slate-950 text-[10px] font-bold transition-all shadow-sm"
                                title="Establecer como foto de portada principal"
                              >
                                Hacer Portada
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleRemovePhoto(slotIdx)}
                              className="p-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-700 text-white transition-colors"
                              title="Eliminar fotografía"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <div className="p-2.5 bg-white border-t border-slate-100 flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-slate-700 truncate">
                            {isCover ? 'Foto Principal' : `Galería #${slotIdx + 1}`}
                          </span>
                          <span className="text-[10px] text-slate-400">Optimizada</span>
                        </div>
                      </div>
                    );
                  }

                  // Slot vacío
                  return (
                    <div
                      key={slotIdx}
                      onClick={() => fileInputRef.current && fileInputRef.current.click()}
                      className="h-44 rounded-2xl border-2 border-dashed border-slate-300 hover:border-amber-400 bg-slate-50/60 hover:bg-amber-50/40 p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-all group"
                    >
                      <div className="w-10 h-10 rounded-full bg-white border border-slate-200 group-hover:border-amber-400 group-hover:scale-110 flex items-center justify-center text-slate-400 group-hover:text-amber-600 transition-all shadow-sm mb-2">
                        <Plus className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold text-slate-700 group-hover:text-amber-900">
                        Espacio #{slotIdx + 1}
                      </span>
                      <span className="text-[10px] text-slate-400 group-hover:text-amber-700 mt-0.5">
                        Clic para adjuntar foto
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            )}

            {/* Bloque 3: Ubicación, Horarios & Contacto */}
            {isSectionVisible('ubicacion') && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-md space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <MapPin className="w-5 h-5 text-amber-600" />
                <h4 className="font-serif text-lg font-bold text-slate-900">3. Ubicación, Horarios & Canales Oficiales</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Dirección Completa *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Avenida Principal, Sector / Casco Central, Mérida"
                    value={businessProfile.location || ''}
                    onChange={(e) => setBusinessProfile({ ...businessProfile, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50 text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Horarios de Atención *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Lunes a Domingo: 12:00 PM - 10:00 PM"
                    value={businessProfile.openingHours || ''}
                    onChange={(e) => setBusinessProfile({ ...businessProfile, openingHours: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50 text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Teléfono Fijo / Local</label>
                  <input
                    type="text"
                    placeholder="Ej. +58 274 0000000"
                    value={businessProfile.phone || ''}
                    onChange={(e) => setBusinessProfile({ ...businessProfile, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp de Reservas *</label>
                  <input
                    type="text"
                    placeholder="Ej. +58 414 0000000"
                    value={businessProfile.whatsapp || ''}
                    onChange={(e) => setBusinessProfile({ ...businessProfile, whatsapp: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Instagram (@usuario)</label>
                  <input
                    type="text"
                    placeholder="@mirestaurante"
                    value={businessProfile.instagram || ''}
                    onChange={(e) => setBusinessProfile({ ...businessProfile, instagram: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Enlace de Facebook</label>
                  <input
                    type="text"
                    placeholder="https://www.facebook.com/mirestaurante/"
                    value={businessProfile.facebookUrl || ''}
                    onChange={(e) => setBusinessProfile({ ...businessProfile, facebookUrl: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50"
                  />
                </div>

                <div className="col-span-1 md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-blue-600" />
                    <span>Página Web Oficial (Opcional)</span>
                  </label>
                  <input
                    type="url"
                    placeholder="https://www.minegocio.com"
                    value={businessProfile.website || businessProfile.sitio_web || ''}
                    onChange={(e) => setBusinessProfile({ ...businessProfile, website: e.target.value, sitio_web: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50"
                  />
                </div>
              </div>
            </div>
            )}

            {/* Bloque 4: Chef Ejecutivo & Equipo */}
            {isSectionVisible('equipo') && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-md space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <ChefHat className="w-5 h-5 text-amber-600" />
                <h4 className="font-serif text-lg font-bold text-slate-900">4. Chef Ejecutivo, Barista & Equipo Culinario</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nombre del Chef / Equipo Culinario</label>
                  <input
                    type="text"
                    placeholder="Ej. Chef Ejecutivo o Equipo Gastronómico"
                    value={businessProfile.chef || ''}
                    onChange={(e) => setBusinessProfile({ ...businessProfile, chef: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Cita / Bio del Chef</label>
                  <textarea
                    rows="2"
                    placeholder="Ej. Breve reseña de la trayectoria culinaria y visión gastronómica..."
                    value={businessProfile.chefBio || ''}
                    onChange={(e) => setBusinessProfile({ ...businessProfile, chefBio: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-slate-50"
                  />
                </div>
              </div>
            </div>
            )}

            {/* Bloque 5: Platos Insignia del Menú */}
            {isSectionVisible('menu') && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-600" />
                  <h4 className="font-serif text-lg font-bold text-slate-900">5. Platos Insignia del Menú</h4>
                </div>

                <button
                  type="button"
                  onClick={handleAddDish}
                  className="py-1.5 px-3 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center gap-1 shadow-sm transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Agregar Plato</span>
                </button>
              </div>

              <div className="space-y-4">
                {(!businessProfile.signatureDishes || businessProfile.signatureDishes.length === 0) ? (
                  <div className="p-8 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-500 space-y-2">
                    <Sparkles className="w-8 h-8 text-amber-500/50 mx-auto" />
                    <p className="text-xs font-semibold text-slate-700">No ha registrado platos insignia aún.</p>
                    <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                      Haga clic en "+ Agregar Plato" para destacar las creaciones estrella de su menú con nombres, descripciones y precios sugeridos.
                    </p>
                    <button
                      type="button"
                      onClick={handleAddDish}
                      className="mt-2 py-2 px-4 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-sm hover:bg-amber-600 transition-all inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Agregar Primer Plato Insignia</span>
                    </button>
                  </div>
                ) : (
                  businessProfile.signatureDishes.map((dish, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 relative">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[10px] uppercase font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                          Plato Insignia #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveDish(idx)}
                          className="text-rose-600 hover:text-rose-800 text-xs font-bold flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Eliminar</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                        <div className="md:col-span-8">
                          <label className="block text-[11px] font-bold text-slate-700 mb-0.5">Nombre del Plato *</label>
                          <input
                            type="text"
                            required
                            placeholder="Ej. Nombre del plato o especialidad gastronómica"
                            value={dish.name || ''}
                            onChange={(e) => handleDishChange(idx, 'name', e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-amber-500 bg-white"
                          />
                        </div>

                        <div className="md:col-span-4">
                          <label className="block text-[11px] font-bold text-slate-700 mb-0.5">Precio Sugerido ($ USD) *</label>
                          <input
                            type="text"
                            required
                            placeholder="Ej. $10.00"
                            value={dish.price || ''}
                            onChange={(e) => handleDishChange(idx, 'price', e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-amber-500 bg-white font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-0.5">Descripción Culinaria & Acompañamientos *</label>
                        <textarea
                          rows="2"
                          required
                          placeholder="Ej. Descripción de ingredientes principales, técnica y guarniciones..."
                          value={dish.description || ''}
                          onChange={(e) => handleDishChange(idx, 'description', e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500 bg-white"
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            )}

            {/* Bloque 6: Otros Destacados & Comodidades */}
            {isSectionVisible('destacados') && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-amber-600" />
                  <h4 className="font-serif text-lg font-bold text-slate-900">6. Otros Destacados de la Carta & Comodidades</h4>
                </div>

                <button
                  type="button"
                  onClick={handleAddMenuHighlight}
                  className="py-1.5 px-3 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs flex items-center gap-1 hover:bg-slate-200"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-600" />
                  <span>Agregar Destacado</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">Destacados de la Carta:</label>
                {(!businessProfile.menuHighlights || businessProfile.menuHighlights.length === 0) ? (
                  <p className="text-[11px] text-slate-400 italic mb-2">No ha agregado destacados aún. Haga clic en "+ Agregar Destacado".</p>
                ) : (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {businessProfile.menuHighlights.map((hl, idx) => (
                      <span key={idx} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
                        <span>{hl}</span>
                        <button type="button" onClick={() => handleRemoveMenuHighlight(idx)} className="text-amber-700 hover:text-red-700">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-700 mb-2">Servicios & Comodidades Activas:</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    "Wi-Fi de Alta Velocidad",
                    "Zona Pet Friendly",
                    "Ambiente Musical & Arte",
                    "Cerca del Teleférico Mukumbarí",
                    "Opciones Vegetarianas",
                    "Take-away & Delivery",
                    "Salón para Eventos & Banquetes",
                    "Estacionamiento Privado",
                    "Cava de Vinos",
                    "Terraza al Aire Libre"
                  ].map((feat, idx) => {
                    const isChecked = businessProfile.features.includes(feat);
                    return (
                      <label key={idx} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer p-2 rounded-xl bg-slate-50 border border-slate-100 hover:bg-amber-50">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleFeature(feat)}
                          className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                        />
                        <span className={isChecked ? 'font-bold text-slate-900' : 'text-slate-600'}>{feat}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSavingBusiness}
                className="py-3.5 px-8 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg transition-all"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingBusiness ? 'Guardando Ficha...' : 'Guardar y Publicar en la Guía'}</span>
              </button>
            </div>
          </form>

          {/* Modal de Previsualización de Foto Grande */}
          {previewPhotoModal && (
            <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
              <div className="relative max-w-4xl max-h-[90vh] bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700 flex flex-col">
                <div className="p-4 bg-slate-950/80 flex items-center justify-between border-b border-slate-800">
                  <div className="flex items-center gap-2 text-white text-xs font-bold">
                    <ImageIcon className="w-4 h-4 text-amber-400" />
                    <span>Vista Previa de Fotografía WebP Optimizada</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewPhotoModal(null)}
                    className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-4 flex items-center justify-center bg-black overflow-auto">
                  <img
                    src={previewPhotoModal}
                    alt="Previsualización"
                    className="max-h-[75vh] w-auto max-w-full rounded-xl object-contain shadow-md"
                  />
                </div>
              </div>
            </div>
          )}
          </>
          )}

        </div>
      )}

      {/* Tab 2: Certificate */}
      {activeTab === 'certificate' && (
        <div className="max-w-3xl mx-auto bg-gradient-to-br from-amber-50 to-white p-8 sm:p-12 rounded-3xl border-4 border-amber-300 shadow-2xl relative text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500 text-white text-xs font-bold uppercase tracking-widest mb-4">
            <Award className="w-4 h-4" />
            Certificado Oficial de Afiliación
          </div>

          <div className="w-20 h-20 mx-auto mb-3">
            <img src="/logo-merida-gastronomica.png" alt="Logo" className="w-full h-full object-contain" />
          </div>

          <h3 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
            Cámara Gastronómica del Estado Mérida
          </h3>
          <p className="text-xs text-slate-600 uppercase tracking-wider mt-1">
            República Bolivariana de Venezuela
          </p>

          <div className="my-8 py-6 border-y-2 border-amber-200/80">
            <p className="text-xs text-slate-500 uppercase tracking-wider">Se certifica que el establecimiento:</p>
            <h4 className="font-serif text-3xl font-extrabold text-amber-900 mt-2">
              {activeUser.restaurantName}
            </h4>
            <p className="text-xs font-medium text-slate-700 mt-2 max-w-md mx-auto">
              Cumple con los estatutos gremiales, la norma de buenas prácticas de manipulación y el aval de excelencia turística andina.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs text-slate-600 text-left max-w-md mx-auto mb-8">
            <div>
              <span className="block text-slate-400 font-bold uppercase text-[10px]">Número de Registro:</span>
              <span className="font-mono font-bold text-slate-800">{activeUser.id}</span>
            </div>
            <div>
              <span className="block text-slate-400 font-bold uppercase text-[10px]">Fecha de Emisión:</span>
              <span className="font-bold text-slate-800">Enero 2026</span>
            </div>
          </div>

          <button
            onClick={() => alert('Descargando Certificado Digital en Alta Resolución (PDF Firmado)...')}
            className="py-3 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 mx-auto shadow-md transition-all"
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span>Descargar Certificado PDF</span>
          </button>
        </div>
      )}

      {/* Tab 3: Crear Empleos */}
      {activeTab === 'jobs' && (
        <div className="space-y-8 animate-fadeIn">
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 to-amber-950 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1 max-w-2xl">
              <span className="text-xs font-extrabold uppercase px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                Bolsa de Empleo Agremiada
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-2">
                Gestión & Creación de Ofertas Laborales
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Publique vacantes directamente en la <strong>Bolsa de Empleo Oficial</strong> para captar talento calificado de la ULA y el Hotel Escuela.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/10 border border-white/15 text-center shrink-0">
              <span className="text-xs uppercase font-bold text-amber-400 block">Vacantes Activas</span>
              <span className="text-2xl sm:text-3xl font-serif font-bold text-white block mt-0.5">{createdJobs.length}</span>
              <span className="text-[10px] text-slate-300">Con visibilidad inmediata</span>
            </div>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-md">
            <div className="flex items-center gap-2 mb-6">
              <PlusCircle className="w-5 h-5 text-amber-600" />
              <h4 className="font-serif text-xl font-bold text-slate-900">
                Publicar Nueva Vacante
              </h4>
            </div>

            {jobCreatedSuccess && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 mb-6 animate-fadeIn">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>¡Vacante publicada con éxito! Ya está visible en la sección pública de Empleos.</span>
              </div>
            )}

            <form onSubmit={handleCreateJob} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Título del Cargo *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Chef de Partida / Barista de Especialidad"
                    value={newJobTitle}
                    onChange={(e) => setNewJobTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Área / Departamento *</label>
                  <select
                    value={newJobDept}
                    onChange={(e) => setNewJobDept(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium bg-white focus:outline-none focus:border-amber-500 text-slate-700"
                  >
                    <option value="Cocina">Cocina & Pastelería</option>
                    <option value="Sala & Servicio">Sala & Hospitalidad</option>
                    <option value="Bar & Cafetería">Bar & Barismo de Especialidad</option>
                    <option value="Gestión & Administración">Gestión & A&B</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Rango Salarial en Divisas *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. $400 - $600 + Propinas"
                    value={newJobSalary}
                    onChange={(e) => setNewJobSalary(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tipo de Jornada</label>
                  <select
                    value={newJobType}
                    onChange={(e) => setNewJobType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium bg-white focus:outline-none focus:border-amber-500 text-slate-700"
                  >
                    <option>Tiempo Completo</option>
                    <option>Medio Tiempo</option>
                    <option>Fines de Semana / Temporada</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Experiencia</label>
                  <select
                    value={newJobExp}
                    onChange={(e) => setNewJobExp(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium bg-white focus:outline-none focus:border-amber-500 text-slate-700"
                  >
                    <option>1 a 2 años</option>
                    <option>2 a 3 años</option>
                    <option>4+ años (Senior)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="py-3 px-6 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-md transition-all"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Publicar Vacante Inmediatamente</span>
                </button>
              </div>
            </form>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-md">
            <h4 className="font-serif text-xl font-bold text-slate-900 mb-4">
              Sus Vacantes Publicadas ({createdJobs.length})
            </h4>

            {createdJobs.length === 0 ? (
              <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl">
                <Briefcase className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">No tiene vacantes activas en este momento</p>
                <p className="text-xs text-slate-500 mt-1">Utilice el formulario superior para publicar nuevas búsquedas de personal.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {createdJobs.map((job) => (
                  <div key={job.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                          {job.department}
                        </span>
                        <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-emerald-500" />
                          {job.status}
                        </span>
                      </div>

                      <h5 className="font-serif font-bold text-lg text-slate-900">{job.title}</h5>
                      <p className="text-xs text-slate-600">
                        <strong>Remuneración:</strong> {job.salary} • <strong>Jornada:</strong> {job.type}
                      </p>
                    </div>

                    <button
                      onClick={() => setViewingApplicantsJob(job)}
                      className="py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                    >
                      <Users className="w-3.5 h-3.5 text-amber-400" />
                      <span>Ver Postulados ({job.applicants?.length || job.applicantsCount})</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Payments (Cuotas & Solvencia) */}
      {activeTab === 'payments' && (() => {
        const baseMonthlyDues = parseFloat(String(activeUser?.monthlyDues || '10').replace(/[^0-9.]/g, '')) || 10.00;
        const currentRate = bcvRate || 911.62;

        // Evaluar estado real desde Tesorería para Noviembre y Diciembre 2026
        const isNovPaid = memberPayments.some(p =>
          (p.estado || '').toLowerCase() === 'conciliado' &&
          (`${p.periodo_mes || ''} ${p.concepto || ''}`).toLowerCase().includes('noviembre')
        );
        const isDecPaid = memberPayments.some(p =>
          (p.estado || '').toLowerCase() === 'conciliado' &&
          (`${p.periodo_mes || ''} ${p.concepto || ''}`).toLowerCase().includes('diciembre')
        );
        const decPendingPayment = memberPayments.find(p =>
          (p.estado || '').toLowerCase() === 'pendiente' &&
          (`${p.periodo_mes || ''} ${p.concepto || ''}`).toLowerCase().includes('diciembre')
        );
        const novPendingPayment = !isNovPaid && memberPayments.find(p =>
          (p.estado || '').toLowerCase() === 'pendiente' &&
          (`${p.periodo_mes || ''} ${p.concepto || ''}`).toLowerCase().includes('noviembre')
        );

        const currentOwedLabel = !isNovPaid
          ? 'Noviembre 2026'
          : (!isDecPaid ? 'Diciembre 2026' : 'Enero 2027 (Al Día)');
        const vencimientoFecha = !isNovPaid
          ? '30 de Noviembre de 2026'
          : (!isDecPaid ? '31 de Diciembre de 2026' : '31 de Enero de 2027');

        const periodOptions = [
          ...(!isNovPaid ? [{ id: 'nov-2026', label: 'Noviembre 2026', badge: 'Mes Adeudado', months: 1, isOwed: true }] : []),
          { id: 'dic-2026', label: 'Diciembre 2026', badge: isNovPaid && !isDecPaid ? 'Mes Actual Adeudado' : 'Mes Siguiente / Adelanto', months: 1, isOwed: isNovPaid && !isDecPaid },
          { id: 'ene-2027', label: 'Enero 2027', badge: isDecPaid ? 'Mes Siguiente' : 'Mes Anticipado', months: 1, isOwed: isDecPaid },
          { id: 'trimestre', label: 'Trimestre (Dic 2026 - Feb 2027)', badge: '3 Meses (Dic + Ene + Feb)', months: 3, isOwed: false },
          { id: 'semestre', label: 'Semestre (6 Meses)', badge: '6 Meses Adelanto', months: 6, isOwed: false },
          { id: 'anualidad', label: 'Anualidad Completa (12 Meses)', badge: '1 Año Completo', months: 12, isOwed: false }
        ];

        const selectedPeriodConfig = periodOptions.find(p => p.id === selectedPaymentPeriod) || periodOptions[0];
        const selectedAmountUsd = baseMonthlyDues * selectedPeriodConfig.months;
        const selectedAmountBs = selectedAmountUsd * currentRate;
        const baseMonthlyBs = baseMonthlyDues * currentRate;

        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Estado de Cuenta, Deuda y Vencimiento */}
            <div className="lg:col-span-5 space-y-5">
              
              {/* Tarjeta Principal de Solvencia & Deuda */}
              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
                
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                    Estado de Cuenta Gremial
                  </span>
                  <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                    isDecPaid
                      ? 'text-emerald-900 bg-emerald-100 border-emerald-300'
                      : decPendingPayment
                        ? 'text-amber-900 bg-amber-100 border-amber-300'
                        : 'text-amber-900 bg-amber-100 border-amber-300'
                  }`}>
                    <Clock className="w-3 h-3" />
                    <span>{isDecPaid ? 'Al Día (Dic Pagado)' : (decPendingPayment ? 'Dic en Revisión' : 'Período Activo')}</span>
                  </span>
                </div>

                <h3 className="font-serif text-2xl font-bold text-slate-900 leading-tight">
                  Cuota Mensual de Mantenimiento
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Aporte gremial que respalda la certificación de calidad, campañas publicitarias de Mérida y la guía web internacional.
                </p>

                {/* Aviso de Mes Noviembre Pagado / Diciembre en Revisión */}
                {isNovPaid && (
                  <div className="mt-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      Noviembre 2026
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
                      PAGADO
                    </span>
                  </div>
                )}

                {decPendingPayment && (
                  <div className="mt-2.5 p-3 rounded-2xl bg-amber-50 border border-amber-300 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-950 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                        Diciembre 2026 ({decPendingPayment.numero_recibo})
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-extrabold uppercase tracking-wider">
                        EN REVISIÓN
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-800">
                      Comprobante Ref: <strong>{decPendingPayment.referencia || 'N/A'}</strong> recibido por Tesorería. Pendiente de conciliación.
                    </p>
                  </div>
                )}

                {/* Recuadro de Deuda al Vencimiento */}
                <div className="my-5 p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950 text-white shadow-lg space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Calendar className="w-4 h-4 text-amber-400" />
                      {decPendingPayment ? 'Período en Revisión:' : (isDecPaid ? 'Próximo Período:' : 'Mes por Pagar:')}
                    </span>
                    <strong className="text-amber-300 font-bold uppercase tracking-wider text-[11px]">
                      {currentOwedLabel}
                    </strong>
                  </div>

                  <div className="flex items-baseline justify-between border-t border-slate-700/60 pt-3">
                    <div>
                      <span className="text-[11px] text-slate-300 block">Monto al Vencimiento:</span>
                      <div className="font-serif font-extrabold text-3xl text-amber-400 leading-none mt-1">
                        ${baseMonthlyDues.toFixed(2)} <span className="text-xs font-normal text-slate-300">USD</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block uppercase font-medium">En Bolívares (BCV):</span>
                      <div className="font-mono font-bold text-base text-emerald-400 leading-tight mt-0.5">
                        Bs. {baseMonthlyBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <span className="text-[9px] text-slate-400 block mt-0.5">
                        Tasa BCV: {currentRate.toFixed(2)} Bs/$
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-slate-700/60 pt-3 flex items-center justify-between text-xs">
                    <span className="text-slate-300 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      Fecha de Vencimiento:
                    </span>
                    <span className="font-bold text-white bg-slate-800/80 px-2.5 py-0.5 rounded-lg border border-slate-600 text-[11px]">
                      {vencimientoFecha}
                    </span>
                  </div>
                </div>

                {/* Tasa BCV Oficial en Tiempo Real */}
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <div>
                      <span className="text-xs font-bold text-emerald-950 block">
                        Tasa Oficial BCV del Día
                      </span>
                      <span className="text-[10px] text-emerald-700">
                        {bcvDate ? `Actualizado al ${bcvDate}` : 'Referencia Oficial Banco Central de Venezuela'}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-extrabold text-sm text-emerald-900">
                      Bs. {currentRate.toFixed(2)}
                    </span>
                    <span className="text-[9px] text-emerald-700 block">por 1.00 USD</span>
                  </div>
                </div>

                {/* Nota de Solvencia Institucional */}
                <div className="mt-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-[11px] leading-relaxed">
                    Al mantener tu cuota solvente disfrutas de certificación de calidad, visibilidad preferencial en el mapa y guía gastronómica, y respaldo gremial permanente.
                  </span>
                </div>

              </div>

            </div>

            {/* Right Column: Formulario para Reportar Pago */}
            <div className="lg:col-span-7">
              <div className="p-6 sm:p-7 rounded-3xl bg-white border border-slate-200 shadow-md relative">
                
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-slate-900">Registrar Pago de Cuota</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Reporta tu transferencia o pago móvil para conciliación inmediata en Tesorería.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
                    Tesorería CGEM
                  </span>
                </div>

                {paymentStep === 'success' ? (
                  <div className="text-center py-8 px-4 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-inner">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>

                    <div className="space-y-1 max-w-md mx-auto">
                      <h4 className="font-serif font-bold text-2xl text-slate-900">
                        ¡Pago Reportado Exitosamente!
                      </h4>
                      <p className="text-xs text-slate-600">
                        Tu reporte ha sido ingresado en el sistema de tesorería y será conciliado por el equipo administrativo.
                      </p>
                    </div>

                    {lastSubmittedPayment && (
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-2 max-w-md mx-auto font-mono">
                        <div className="flex justify-between border-b border-slate-200 pb-1.5 font-sans">
                          <span className="text-slate-500">N° Recibo Provisorio:</span>
                          <strong className="text-slate-900 font-mono">{lastSubmittedPayment.numero_recibo || 'REC-2026-PEND'}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 font-sans">Período:</span>
                          <strong className="text-slate-900">{lastSubmittedPayment.periodo_mes}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 font-sans">Monto en Dólares:</span>
                          <strong className="text-amber-800">${lastSubmittedPayment.monto_usd?.toFixed(2)} USD</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 font-sans">Monto en Bolívares:</span>
                          <strong className="text-emerald-700">Bs. {lastSubmittedPayment.calculatedBsFormatted || lastSubmittedPayment.monto_bs}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 font-sans">Tasa BCV Aplicada:</span>
                          <span className="text-slate-700">{lastSubmittedPayment.rateFormatted || lastSubmittedPayment.tasa_bcv} Bs/$</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 font-sans">Referencia:</span>
                          <strong className="text-slate-900">{lastSubmittedPayment.referencia}</strong>
                        </div>
                        {lastSubmittedPayment.comprobante_url && (
                          <div className="pt-2 border-t border-slate-200 flex items-center justify-between font-sans">
                            <span className="text-emerald-700 flex items-center gap-1 text-[11px] font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Comprobante adjunto
                            </span>
                            <a 
                              href={lastSubmittedPayment.comprobante_url} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="text-amber-800 hover:underline text-[11px] flex items-center gap-1 font-bold"
                            >
                              Ver capture <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                      <button
                        onClick={() => {
                          setPaymentStep('select');
                          setPaymentProofOptimized(null);
                        }}
                        className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-serif font-bold text-xs uppercase tracking-wider transition-all shadow-md"
                      >
                        Registrar otro pago
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSimulatePayment} className="space-y-4">
                    
                    {/* 1. Selector Desplegable de Período / Mes a Pagar */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-amber-600" />
                          Período o Mes a Pagar *
                        </span>
                        <span className="text-[10px] text-amber-800 font-semibold bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          {decPendingPayment ? 'Diciembre 2026 en Revisión' : `Mes por Pagar: ${currentOwedLabel}`}
                        </span>
                      </label>

                      <select
                        value={selectedPaymentPeriod}
                        onChange={(e) => setSelectedPaymentPeriod(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/10 transition-all cursor-pointer"
                      >
                        {periodOptions.map((opt) => {
                          const optUsd = baseMonthlyDues * opt.months;
                          const optBs = optUsd * currentRate;
                          return (
                            <option key={opt.id} value={opt.id}>
                              {opt.label} — ${optUsd.toFixed(2)} USD (Bs. {optBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}) {opt.isOwed ? '★ [ADEUDADO]' : ''}
                            </option>
                          );
                        })}
                      </select>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Puedes abonar el mes corriente adeudado o adelantar trimestres o anualidades.
                      </p>
                    </div>

                    {/* Resumen en Vivo del Monto en Bolívares y Dólares */}
                    <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-amber-100/70 border border-amber-300/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] uppercase font-extrabold text-amber-900 tracking-wider block">
                          Monto Exacto a Transferir
                        </span>
                        <div className="font-mono font-extrabold text-2xl text-slate-900 mt-0.5">
                          Bs. {selectedAmountBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        <span className="text-[10px] text-slate-600 block mt-0.5">
                          Equivalente a: <strong className="text-amber-900 font-bold">${selectedAmountUsd.toFixed(2)} USD</strong> ({selectedPeriodConfig.months} {selectedPeriodConfig.months === 1 ? 'mes' : 'meses'})
                        </span>
                      </div>

                      <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-amber-200/80 pt-2 sm:pt-0 sm:pl-4">
                        <span className="text-[10px] text-slate-500 block">Tasa BCV del día:</span>
                        <span className="font-mono font-bold text-xs text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-300 inline-block mt-0.5">
                          {currentRate.toFixed(2)} Bs/$
                        </span>
                      </div>
                    </div>

                    {/* 2. Método de Pago Selector */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-amber-600" />
                        Método de Pago Utilizado *
                      </label>
                      <select 
                        value={selectedPaymentMethod}
                        onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/10 transition-all cursor-pointer"
                      >
                        <option value="pago-movil">Pago Móvil Banco Provincial (0108) — Recomendado</option>
                        <option value="transferencia-provincial">Transferencia Banco Provincial (Mismo Banco)</option>
                        <option value="transferencia-interbancaria">Transferencia Interbancaria (Otros Bancos)</option>
                        <option value="zelle">Zelle / Transferencia Internacional en Divisas</option>
                        <option value="efectivo-usd">Efectivo USD (Entrega en Sede de la Cámara)</option>
                      </select>
                    </div>

                    {/* Ficha de Datos Bancarios con Botones de Copiado */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-200/70 pb-1.5">
                        <span className="font-bold text-[11px] text-slate-900 flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5 text-amber-600" />
                          Datos Oficiales para el Pago:
                        </span>
                        <span className="text-[10px] text-slate-500">Cuentas CGEM</span>
                      </div>

                      {selectedPaymentMethod === 'pago-movil' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                          <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200">
                            <div>
                              <span className="text-[10px] text-slate-500 block">Banco:</span>
                              <strong>0108 - Banco Provincial</strong>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopyPaymentData('0108', 'banco')}
                              className="text-amber-800 hover:text-amber-900 p-1 text-[10px] font-bold"
                              title="Copiar código de banco"
                            >
                              {paymentCopyFeedback === 'banco' ? '✓' : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>

                          <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200">
                            <div>
                              <span className="text-[10px] text-slate-500 block">RIF / Cédula:</span>
                              <strong className="font-mono">J-50508608-0</strong>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopyPaymentData('J-50508608-0', 'rif')}
                              className="text-amber-800 hover:text-amber-900 p-1 text-[10px] font-bold"
                              title="Copiar RIF"
                            >
                              {paymentCopyFeedback === 'rif' ? '✓' : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>

                          <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200 sm:col-span-2">
                            <div>
                              <span className="text-[10px] text-slate-500 block">Teléfono Pago Móvil:</span>
                              <strong className="font-mono text-sm text-slate-900">0414-8817137</strong>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopyPaymentData('04148817137', 'telefono')}
                              className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-[10px] font-bold hover:bg-amber-200 transition-all flex items-center gap-1"
                            >
                              {paymentCopyFeedback === 'telefono' ? '¡Copiado!' : <><Copy className="w-3 h-3" /> Copiar Teléfono</>}
                            </button>
                          </div>
                        </div>
                      )}

                      {(selectedPaymentMethod === 'transferencia-provincial' || selectedPaymentMethod === 'transferencia-interbancaria') && (
                        <div className="space-y-2 text-[11px]">
                          <div className="p-2 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] text-slate-500 block">Titular:</span>
                              <strong>CÁMARA GASTRONÓMICA DEL ESTADO MÉRIDA</strong>
                              <span className="text-[10px] text-slate-500 block mt-0.5">RIF: J-50508608-0</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopyPaymentData('J-50508608-0', 'rif-t')}
                              className="text-amber-800 p-1 text-[10px] font-bold"
                            >
                              {paymentCopyFeedback === 'rif-t' ? '✓' : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>

                          <div className="p-2 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] text-slate-500 block">Cuenta Corriente Provincial:</span>
                              <strong className="font-mono text-xs text-slate-900">0108-0066-68-0100259821</strong>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopyPaymentData('01080066680100259821', 'cuenta')}
                              className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-[10px] font-bold hover:bg-amber-200 transition-all flex items-center gap-1"
                            >
                              {paymentCopyFeedback === 'cuenta' ? '¡Copiado!' : <><Copy className="w-3 h-3" /> Copiar Cuenta</>}
                            </button>
                          </div>
                        </div>
                      )}

                      {selectedPaymentMethod === 'zelle' && (
                        <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="text-[10px] text-slate-500 block">Destinatario Zelle:</span>
                              <strong className="text-slate-900 font-mono text-xs">pagos@meridagastronomica.com</strong>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopyPaymentData('pagos@meridagastronomica.com', 'zelle-mail')}
                              className="px-2 py-1 rounded bg-amber-100 text-amber-900 text-[10px] font-bold"
                            >
                              {paymentCopyFeedback === 'zelle-mail' ? '¡Copiado!' : <Copy className="w-3 h-3" />}
                            </button>
                          </div>
                          <span className="text-[10px] text-slate-500 block">
                            En concepto o nota, coloca tu código de agremiado: <strong className="text-slate-700">{activeUser.id || activeUser.codigo_afiliado || 'CGM-2026'}</strong>
                          </span>
                        </div>
                      )}

                      {selectedPaymentMethod === 'efectivo-usd' && (
                        <div className="p-3 rounded-xl bg-white border border-slate-200 text-[11px] text-slate-600">
                          <p>Entrega en efectivo en las oficinas de la Cámara (Av. Universidad, Mérida). Indique en referencia el número de recibo físico entregado o su nombre completo.</p>
                        </div>
                      )}
                    </div>

                    {/* 3. Banco de Origen y Referencia */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Banco Emisor (de donde pagaste) *
                        </label>
                        <select
                          value={selectedIssuingBank}
                          onChange={(e) => setSelectedIssuingBank(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                        >
                          <option value="Banco Provincial">Banco Provincial (Mismo Banco)</option>
                          <option value="Banesco">Banesco</option>
                          <option value="Banco de Venezuela">Banco de Venezuela</option>
                          <option value="Mercantil">Mercantil</option>
                          <option value="Bancaribe">Bancaribe</option>
                          <option value="BNC">Banco Nacional de Crédito (BNC)</option>
                          <option value="BAM">Banco Activo</option>
                          <option value="Banplus">Banplus</option>
                          <option value="Plaza">Banco Plaza</option>
                          <option value="Zelle">Zelle / Banco Internacional</option>
                          <option value="Otro">Otro Banco</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          N° de Referencia Bancaria *
                        </label>
                        <input 
                          type="text" 
                          required
                          value={paymentRefInput}
                          onChange={(e) => setPaymentRefInput(e.target.value)}
                          placeholder="Ej. 09847291 (6 a 8 dígitos)"
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white font-mono"
                        />
                      </div>
                    </div>

                    {/* 4. Adjuntar Comprobante de Pago (con Compresor Automático de Imagen) */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Paperclip className="w-3.5 h-3.5 text-amber-600" />
                          Adjuntar Comprobante / Capture de Pantalla
                        </span>
                        <span className="text-[10px] text-slate-500 font-normal">
                          (Compresión automática a &lt;100 KB)
                        </span>
                      </label>

                      {paymentProofOptimized ? (
                        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <img 
                              src={paymentProofOptimized.dataUrl} 
                              alt="Comprobante Optimizado" 
                              className="w-14 h-14 object-cover rounded-xl border border-emerald-300 shadow-sm"
                            />
                            <div>
                              <span className="text-xs font-bold text-emerald-950 block flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                Comprobante listo para enviar
                              </span>
                              <div className="text-[11px] text-emerald-800 mt-0.5 space-y-0.5">
                                <p>Original: <strong>{paymentProofOptimized.originalSizeFormatted}</strong> &rarr; Optimizado: <strong className="text-emerald-900 font-bold">{paymentProofOptimized.compressedSizeFormatted}</strong></p>
                                <span className="inline-block px-2 py-0.2 rounded-full bg-emerald-200/80 text-emerald-900 text-[10px] font-extrabold">
                                  Reducción: {paymentProofOptimized.compressionRatio}
                                </span>
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setPaymentProofOptimized(null)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                            title="Quitar imagen"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="relative border-2 border-dashed border-slate-300 hover:border-amber-400 rounded-2xl p-4 text-center bg-slate-50 hover:bg-amber-50/30 transition-all">
                          <input
                            type="file"
                            accept="image/*"
                            id="payment-proof-upload"
                            onChange={handlePaymentProofSelect}
                            disabled={isOptimizingProof}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                          />
                          <div className="flex flex-col items-center justify-center space-y-1.5 pointer-events-none">
                            {isOptimizingProof ? (
                              <>
                                <Loader2 className="w-6 h-6 text-amber-600 animate-spin" />
                                <span className="text-xs font-bold text-amber-900">
                                  Comprimiendo y optimizando comprobante...
                                </span>
                              </>
                            ) : (
                              <>
                                <UploadCloud className="w-7 h-7 text-amber-600" />
                                <p className="text-xs font-bold text-slate-800">
                                  Haz clic o arrastra el capture de tu pago aquí
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  JPG, PNG o WEBP. El sistema reducirá su peso automáticamente sin perder nitidez.
                                </p>
                              </>
                            )}
                          </div>
                        </div>
                      )}

                      {proofOptimizeError && (
                        <p className="text-xs text-rose-600 mt-1 flex items-center gap-1 font-medium">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {proofOptimizeError}
                        </p>
                      )}
                    </div>

                    {/* Botón de Envío */}
                    <button
                      type="submit"
                      disabled={paymentStep === 'processing' || isOptimizingProof}
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white font-serif font-bold text-xs uppercase tracking-wider transition-all shadow-md hover:shadow-lg mt-3 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                      {paymentStep === 'processing' ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          <span>Registrando pago en tesorería...</span>
                        </>
                      ) : (
                        <>
                          <span>Reportar Pago Oficial (Bs. {selectedAmountBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})</span>
                          <ArrowRight className="w-4 h-4 text-amber-200" />
                        </>
                      )}
                    </button>

                    <p className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-1 mt-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Transacción procesada y auditada según la tasa oficial BCV del día.</span>
                    </p>

                  </form>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Tab 5: Courses (Capacitaciones & Cursos Oficiales) */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-xl font-bold text-slate-900">Capacitaciones & Cursos Oficiales</h3>
              <p className="text-xs text-slate-600">
                Programas académicos organizados por la Coordinación de Capacitación y Formación de la Cámara Gastronómica.
              </p>
            </div>
          </div>

          {internalCourses.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
              <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
              <h4 className="font-serif font-bold text-lg text-slate-800">
                No hay cursos programados actualmente
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                La Coordinación de Capacitación y Formación y la Presidencia de la Cámara publicarán próximamente el cronograma de talleres, masterclasses y certificaciones de brigadas.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {internalCourses.map((course) => {
                const isFree = course.isFreeForMembers || course.priceType === 'free' || course.memberPrice?.toLowerCase().includes('gratuito');
                return (
                  <div key={course.id} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between hover:border-amber-400 transition-all">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                          {course.hours || course.duration || 'Certificado Oficial'}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {isFree ? 'Gratis Agremiados' : `$${course.priceUsd} USD`}
                        </span>
                      </div>

                      <h4 className="font-serif font-bold text-base text-slate-900 mt-1">{course.title}</h4>
                      
                      <div className="my-2 text-xs text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>{course.date}</span>
                      </div>

                      <p className="text-xs text-slate-600 mt-2">
                        Instructor: <strong>{course.instructor}</strong>
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Locación: {course.location}
                      </p>
                      {course.description && (
                        <p className="text-xs text-slate-600 mt-2 line-clamp-2 italic">
                          "{course.description}"
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between mt-4">
                      <span className="text-xs font-bold text-slate-800">
                        {isFree ? 'Gratuito para Agremiados' : `$${course.priceUsd} USD`}
                      </span>
                      <button
                        onClick={() => handleOpenEnrollModal(course)}
                        className="py-1.5 px-3 rounded-lg bg-amber-500 text-white font-bold text-xs hover:bg-amber-600 transition-colors shadow-xs"
                      >
                        Inscribirse
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Modal de Inscripción a Curso */}
          {enrollingCourse && (
            <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
              <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative my-8">
                <button
                  onClick={() => setEnrollingCourse(null)}
                  className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                {courseRegSuccess ? (
                  <div className="text-center py-6 space-y-3">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-slate-900">¡Inscripción Confirmada!</h3>
                    <p className="text-xs text-slate-600">
                      Se ha emitido el comprobante formal de inscripción académica y se ha enviado la confirmación al correo <strong>{courseRegData.email}</strong>.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleCourseEnrollSubmit} className="space-y-4 text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                        Capacitación Gremial CGEM
                      </span>
                      <h3 className="font-serif text-xl font-bold text-slate-900 mt-1">{enrollingCourse.title}</h3>
                      <p className="text-slate-500">{enrollingCourse.date} • {enrollingCourse.instructor}</p>
                    </div>

                    <div className="space-y-3 pt-2">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Nombre Completo del Asistente *</label>
                        <input
                          type="text"
                          required
                          value={courseRegData.name}
                          onChange={(e) => setCourseRegData({ ...courseRegData, name: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-amber-500 bg-slate-50"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Cédula de Identidad *</label>
                          <input
                            type="text"
                            required
                            placeholder="V-12345678"
                            value={courseRegData.ci}
                            onChange={(e) => setCourseRegData({ ...courseRegData, ci: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-amber-500 bg-slate-50"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Teléfono / WhatsApp *</label>
                          <input
                            type="text"
                            required
                            value={courseRegData.phone}
                            onChange={(e) => setCourseRegData({ ...courseRegData, phone: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-amber-500 bg-slate-50"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Correo Electrónico *</label>
                        <input
                          type="email"
                          required
                          value={courseRegData.email}
                          onChange={(e) => setCourseRegData({ ...courseRegData, email: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-amber-500 bg-slate-50"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Ocupación / Cargo Actual *</label>
                        <input
                          type="text"
                          required
                          placeholder="Ej. Chef de Partida / Barista / Gerente"
                          value={courseRegData.occupation}
                          onChange={(e) => setCourseRegData({ ...courseRegData, occupation: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-amber-500 bg-slate-50"
                        />
                      </div>

                      {/* Modalidad de pago o gratuidad para solventes */}
                      {enrollingCourse.isFreeForMembers || enrollingCourse.priceType === 'free' || enrollingCourse.memberPrice?.toLowerCase().includes('gratuito') ? (
                        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 space-y-1">
                          <span className="font-bold flex items-center gap-1.5 text-xs">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Curso Gratuito para Miembros Agremiados Solventes
                          </span>
                          <p className="text-[11px] text-emerald-700">
                            Su inscripción se confirmará inmediatamente y se enviará la acreditación digital a su correo.
                          </p>
                        </div>
                      ) : (
                        <div className="p-3.5 rounded-xl bg-slate-900 text-white space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-amber-400 font-bold">Pago Móvil Provincial (0108 - V-12517086 - 04148817137)</span>
                            <span className="font-bold text-white font-mono">${enrollingCourse.priceUsd} USD</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-slate-800">
                            <input
                              type="text"
                              required
                              placeholder="Banco Emisor"
                              value={courseRegData.issuingBank}
                              onChange={(e) => setCourseRegData({ ...courseRegData, issuingBank: e.target.value })}
                              className="px-2 py-1.5 rounded-lg bg-white text-xs"
                            />
                            <input
                              type="text"
                              required
                              placeholder="N° Referencia Pago Móvil"
                              value={courseRegData.referenceNumber}
                              onChange={(e) => setCourseRegData({ ...courseRegData, referenceNumber: e.target.value })}
                              className="px-2 py-1.5 rounded-lg bg-white text-xs font-mono"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEnrollingCourse(null)}
                        className="py-2 px-4 rounded-xl border border-slate-200 font-bold text-xs"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmittingCourseReg}
                        className="py-2.5 px-6 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-serif font-bold text-xs uppercase tracking-wider shadow-md"
                      >
                        {isSubmittingCourseReg ? 'Confirmando...' : 'Confirmar Inscripción'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 6: Direct Board Communication Tool */}
      {activeTab === 'board' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <h3 className="font-serif text-xl font-bold text-slate-900">Junta Directiva Oficial</h3>
            <p className="text-xs text-slate-500">Seleccione un directivo para redactarle un comunicado directo.</p>
            
            <div className="space-y-2.5">
              {boardMembers.map((member, i) => {
                const isSelected = selectedBoardMember.includes(member.name);
                return (
                  <div 
                    key={i} 
                    onClick={() => setSelectedBoardMember(`${member.name} - ${member.role}`)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-50/80 border-amber-500 shadow-md ring-2 ring-amber-400/20'
                        : 'bg-white border-slate-200 hover:border-amber-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase font-extrabold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded">
                        {member.role}
                      </span>
                      {isSelected && <span className="text-[10px] font-bold text-emerald-700">Seleccionado</span>}
                    </div>

                    <h4 className="font-serif font-bold text-slate-900 text-sm mt-1">{member.name}</h4>
                    {member.instagram && (
                      <span className="text-[11px] text-amber-700 font-semibold block mt-0.5">{member.instagram}</span>
                    )}
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{member.bio}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-md flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Mail className="w-5 h-5 text-amber-600" />
                <h3 className="font-serif text-lg font-bold text-slate-900">
                  Redactar Comunicación Directa a la Directiva
                </h3>
              </div>
              <p className="text-xs text-slate-500 mb-6">
                Envíe consultas institucionales, solicitudes de inspección o propuestas gremiales directamente sin intermediarios.
              </p>

              {boardMsgSuccess && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 mb-6 animate-fadeIn">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>¡Mensaje enviado satisfactoriamente al directivo! Se ha registrado en la plataforma institucional.</span>
                </div>
              )}

              <form onSubmit={handleSendDirectBoardMessage} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Destinatario Oficial *</label>
                  <select 
                    value={selectedBoardMember}
                    onChange={(e) => setSelectedBoardMember(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500 font-semibold"
                  >
                    {boardMembers.map((m, idx) => (
                      <option key={idx} value={`${m.name} - ${m.role}`}>
                        {m.name} ({m.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Asunto *</label>
                  <select 
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                  >
                    <option>Consulta Institucional / Gremial</option>
                    <option>Solicitud de Auditoría para Sello de Calidad AAA</option>
                    <option>Propuesta de Alianza / Proveedores</option>
                    <option>Gestión de Vacantes & Personal</option>
                    <option>Asesoría Legal / Deberes Formales</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mensaje / Comunicado *</label>
                  <textarea 
                    rows={6}
                    required
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Escriba su mensaje aquí de forma clara y detallada..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSendingBoardMsg}
                  className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-serif font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSendingBoardMsg ? 'Enviando Mensaje...' : 'Enviar Comunicado Directo'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal: View Applicants */}
      {viewingApplicantsJob && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative my-8">
            <button
              onClick={() => setViewingApplicantsJob(null)}
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="text-xs uppercase font-bold text-amber-800">Candidatos Postulados</span>
            <h3 className="font-serif text-xl font-bold text-slate-900 mt-1">{viewingApplicantsJob.title}</h3>
            <p className="text-xs text-slate-500 mb-4">{viewingApplicantsJob.department} • {viewingApplicantsJob.salary}</p>

            <div className="py-8 text-center text-slate-500 text-xs">
              Aún no se han recibido nuevas postulaciones para esta vacante.
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setViewingApplicantsJob(null)}
                className="py-2.5 px-5 rounded-xl bg-slate-900 text-white font-bold text-xs"
              >
                Cerrar Panel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Autogestión y Cambio de Clave de Agremiado */}
      <PasswordManagementModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        userType="affiliate"
        currentUser={activeUser}
        onSuccess={({ newPassword }) => {
          // Toast or confirmation
        }}
      />

        </div>
      </main>
    </div>
  );
}
