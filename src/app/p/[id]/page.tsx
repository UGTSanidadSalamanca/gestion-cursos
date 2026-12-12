"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    BookOpen,
    Clock,
    Users,
    Euro,
    Calendar,
    CheckCircle2,
    MessageSquare,
    ShieldCheck,
    ExternalLink,
    Printer,
    User,
    Mail,
    Phone,
    Fingerprint,
    CreditCard,
    Info,
    Award,
    Layers,
    FileText,
    Sparkles,
    AlertCircle,
    Lock,
    Tag,
    Percent,
    ChevronDown,
    ChevronUp
} from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"
import { QRCodeSVG } from "qrcode.react"
import { jsPDF } from "jspdf"
import html2canvas from "html2canvas"
import { formatTimeUTC, formatPrice } from "@/lib/utils"
import { FaqAccordion } from "@/components/faqs/faq-accordion"

interface DiscountRule {
    id?: string
    percentage: number
    concept: string
}

interface PublicCourse {
    id: string
    title: string
    description?: string
    publicDescription?: string
    benefits?: string
    code: string
    level: string
    duration: number
    durationPeriod?: string
    price?: number
    priceUnit?: string
    paymentFrequency?: string
    hasRegistrationFee?: boolean
    registrationFee?: number
    affiliateRegistrationFee?: number
    affiliatePrice?: number
    startDate?: string
    startDateHasDay?: boolean
    endDate?: string
    isActive?: boolean
    features?: string
    callUrl?: string
    hasCertificate?: boolean
    hasMaterials?: boolean
    availableForNonMembers?: boolean
    hasDiscounts?: boolean
    discountDescription?: string
    discountRules?: string | DiscountRule[]
    hasOffer?: boolean
    offerTitle?: string
    offerDescription?: string
    offerBadge?: string
    customHtml?: string
    imageUrl?: string
    minStudents?: number
    maxStudents?: number
    modules?: {
        title: string
        description?: string
        teacher?: { name: string }
    }[]
    schedules?: {
        dayOfWeek: string
        startTime: string
        endTime: string
        classroom?: string
        isRecurring?: boolean
    }[]
    showFaqs?: boolean
    includeGlobalFaqs?: boolean
    faqs?: {
        id: string
        question: string
        answer: string
        category?: string
        order?: number
        isActive?: boolean
    }[]
}

export default function PublicCoursePage({ params }: { params: Promise<{ id: string }> }) {
    const [id, setId] = useState<string | null>(null)
    const [course, setCourse] = useState<PublicCourse | null>(null)
    const [loading, setLoading] = useState(true)
    const [imageError, setImageError] = useState(false)
    const [showAllModules, setShowAllModules] = useState(false)
    const [showConditionsDetail, setShowConditionsDetail] = useState(false)
    const [activeSection, setActiveSection] = useState<string>('matricula')

    const getSafeImageUrl = (url?: string) => {
        if (!url) return ''
        let clean = url
            .replace(/\/Imagenes\/cursos\/aux%20admin%20junta\.png/g, '/Imagenes/cursos/aux-admin-junta.png')
            .replace(/\/Imagenes\/cursos\/aux%20admin%20sacyl\.png/g, '/Imagenes/cursos/aux-admin-sacyl.png')
            .replace('/Imagenes/cursos/aux admin junta.png', '/Imagenes/cursos/aux-admin-junta.png')
            .replace('/Imagenes/cursos/aux admin sacyl.png', '/Imagenes/cursos/aux-admin-sacyl.png')
        if (!clean.startsWith('http')) {
            clean = encodeURI(decodeURI(clean))
        }
        return clean
    }

    const getDiscountRules = (): DiscountRule[] => {
        if (!course?.discountRules) return []
        try {
            return typeof course.discountRules === 'string' ? JSON.parse(course.discountRules) : course.discountRules
        } catch (e) {
            return []
        }
    }

    useEffect(() => {
        const resolveParams = async () => {
            const resolvedParams = await params;
            setId(resolvedParams.id);
        };
        resolveParams();
    }, [params]);

    useEffect(() => {
        if (!id) return;
        const fetchCourse = async () => {
            try {
                const response = await fetch(`/api/public/course/${id}`)
                if (response.ok) {
                    const data = await response.json()
                    setCourse(data)
                }
            } catch (error) {
                console.error("Error fetching public course:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchCourse()
    }, [id])

    useEffect(() => {
        if (!course) return;
        const sectionIds = ['matricula', 'descripcion', 'temario', 'horarios', 'info-extra', 'faqs', 'condiciones'];
        const elements = sectionIds
            .map(secId => document.getElementById(secId))
            .filter((el): el is HTMLElement => el !== null);

        if (elements.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries.find(entry => entry.isIntersecting);
                if (visible?.target?.id) {
                    setActiveSection(visible.target.id);
                }
            },
            { rootMargin: '-20% 0px -65% 0px', threshold: 0.05 }
        );

        elements.forEach(el => observer.observe(el));
        return () => observer.disconnect();
    }, [course]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-4 p-8 bg-white rounded-3xl shadow-sm border border-slate-100">
                    <div className="h-16 w-16 rounded-2xl bg-red-50 flex items-center justify-center animate-pulse">
                        <img src="/ugt-logo.png" alt="Logo UGT" className="h-10 w-auto object-contain" />
                    </div>
                    <div className="text-center">
                        <p className="text-sm font-black text-slate-800 tracking-tight uppercase">Servicios Públicos UGT</p>
                        <p className="text-xs font-bold text-red-600 uppercase tracking-widest mt-0.5">Cargando programa...</p>
                    </div>
                </div>
            </div>
        )
    }

    if (!course) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
                <Card className="max-w-md w-full text-center p-8 border-none shadow-xl rounded-3xl bg-white">
                    <div className="bg-red-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-red-600">
                        <BookOpen className="h-8 w-8" />
                    </div>
                    <CardTitle className="text-2xl font-black text-slate-900">Curso no disponible</CardTitle>
                    <CardDescription className="mt-2 text-slate-500 text-sm">
                        El enlace no es válido o el programa formativo ha sido retirado.
                    </CardDescription>
                    <Button className="mt-6 w-full bg-red-600 hover:bg-red-700 text-white font-bold h-12 rounded-2xl" onClick={() => window.location.href = '/'}>
                        Ir al portal de formación
                    </Button>
                </Card>
            </div>
        )
    }

    const handleInterest = () => {
        const message = `¡Hola! Me interesa información sobre el curso: "${course.title}" (${course.code}). ¿Podríais informarme sobre disponibilidad y matrícula?`
        window.open(`https://wa.me/34600437134?text=${encodeURIComponent(message)}`, '_blank')
    }

    const currentYear = new Date().getFullYear()
    const paymentConcept = course ? `${course.code}${currentYear}` : ''
    const currentUrl = typeof window !== 'undefined' ? window.location.href : ''

    const benefitsList = course.benefits
        ? course.benefits.split(/,|\n/).map(b => b.trim()).filter(b => b !== "")
        : []

    const featuresList = course.features
        ? course.features.split(/,|\n/).map(f => f.trim()).filter(f => f !== "")
        : []

    const getSpanishLevel = (level: string) => {
        const levels: Record<string, string> = {
            'BEGINNER': 'Iniciación',
            'INTERMEDIATE': 'Intermedio',
            'ADVANCED': 'Avanzado',
            'EXPERT': 'Experto',
            'PREPARACION_OPOSICIONES': 'Prep. Oposiciones'
        };
        return levels[level] || level;
    }

    const getPriceUnitLabel = (unit?: string) => {
        if (!unit) return '';
        const u = unit.toUpperCase();
        if (u === 'SESSION' || u === 'SESIÓN' || u === 'SESION') return 'por sesión';
        if (u === 'MONTH' || u === 'MES') return 'al mes';
        if (u === 'TRIMESTER' || u === 'TRIMESTRE') return 'al trimestre';
        if (u === 'YEAR' || u === 'AÑO' || u === 'ANO') return 'al año';
        if (u === 'FULL' || u === 'TOTAL') return 'precio total';
        return `por ${unit.toLowerCase()}`;
    }

    const getFrequencyLabel = (frequency?: string) => {
        if (!frequency) return '';
        switch (frequency) {
            case 'SINGLE': return 'Pago único';
            case '2_PAYMENTS': return 'En 2 pagos (fraccionado)';
            case '3_PAYMENTS': return 'En 3 pagos (fraccionado)';
            case '4_PAYMENTS': return 'En 4 pagos (fraccionado)';
            case '5_PAYMENTS': return 'En 5 pagos (fraccionado)';
            case '6_PAYMENTS': return 'En 6 pagos (fraccionado)';
            case 'MONTHLY': return 'Pago mensual';
            case 'BIMONTHLY': return 'Pago bimestral';
            case 'TRIMESTER': return 'Pago trimestral';
            case 'SEMESTER': return 'Pago semestral';
            case 'ANNUAL': return 'Pago anual';
            default: return frequency;
        }
    }

    const getFractionInfo = (price?: number | null, frequency?: string) => {
        if (!price || price <= 0) return null;
        let count = 0;
        if (frequency === '2_PAYMENTS') count = 2;
        else if (frequency === '3_PAYMENTS') count = 3;
        else if (frequency === '4_PAYMENTS') count = 4;
        else if (frequency === '5_PAYMENTS') count = 5;
        else if (frequency === '6_PAYMENTS') count = 6;

        if (count > 0) {
            const installmentPrice = price / count;
            return {
                isFractioned: true,
                count,
                installmentPrice,
                totalPrice: price,
                mainDisplay: `${formatPrice(installmentPrice)} €`,
                perInstallmentText: `por cuota (${count} pagos)`,
                totalText: `Total del curso: ${formatPrice(price)} € (${count} plazos de ${formatPrice(installmentPrice)} €)`
            };
        }
        return null;
    }

    const formatCourseStartDate = (dateStr?: string, hasDay: boolean = true) => {
        if (!dateStr) return '';
        try {
            const raw = dateStr.split('T')[0];
            const parts = raw.split('-').map(Number);
            if (parts.length < 2 || isNaN(parts[0]) || isNaN(parts[1])) return '';
            const year = parts[0];
            const month = parts[1];
            const day = parts[2] || 1;
            const d = new Date(Date.UTC(year, month - 1, day));
            if (hasDay === false) {
                const monthName = d.toLocaleDateString('es-ES', { month: 'long', timeZone: 'UTC' });
                return `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} de ${year}`;
            }
            return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
        } catch {
            return '';
        }
    }

    const getSpanishSchedule = (schedule: any, startDate?: string) => {
        const dayMap: Record<string, string> = {
            'MONDAY': 'Lunes',
            'TUESDAY': 'Martes',
            'WEDNESDAY': 'Miércoles',
            'THURSDAY': 'Jueves',
            'FRIDAY': 'Viernes',
            'SATURDAY': 'Sábado',
            'SUNDAY': 'Domingo'
        };

        const daySpan = dayMap[schedule.dayOfWeek] || schedule.dayOfWeek;
        const timeStr = `${formatTimeUTC(schedule.startTime)} a ${formatTimeUTC(schedule.endTime)}`;

        if (schedule.isRecurring === false) {
            const datePart = new Date(schedule.startTime).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', timeZone: 'UTC' });
            return `${daySpan}, ${datePart} (${timeStr})`;
        }

        return `${daySpan}s (${timeStr})`;
    }

    const handleExportPDF = async () => {
        const toastId = toast.loading("Generando documento PDF...")
        const element = document.getElementById('public-course-landing')
        const noPrint = element ? element.querySelectorAll('.no-print') : []
        const pdfForceShow = element ? element.querySelectorAll('.pdf-force-show') : []
        try {
            if (!element) {
                toast.error("Error al localizar el contenido", { id: toastId })
                return
            }

            noPrint.forEach((el: any) => el.style.display = 'none')
            pdfForceShow.forEach((el: any) => el.style.display = 'block')

            const canvas = await html2canvas(element, {
                scale: 2.5,
                useCORS: true,
                backgroundColor: "#ffffff",
                logging: false,
                windowWidth: 1200
            })

            const imgData = canvas.toDataURL('image/jpeg', 0.95)
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4',
                compress: true
            })

            const pageWidth = pdf.internal.pageSize.getWidth()
            const pageHeight = pdf.internal.pageSize.getHeight()
            const imgProps = pdf.getImageProperties(imgData)
            const imgHeight = (imgProps.height * pageWidth) / imgProps.width

            let heightLeft = imgHeight
            let position = 0

            pdf.addImage(imgData, 'JPEG', 0, position, pageWidth, imgHeight)
            heightLeft -= pageHeight

            while (heightLeft > 0) {
                position = heightLeft - imgHeight
                pdf.addPage()
                pdf.addImage(imgData, 'JPEG', 0, position, pageWidth, imgHeight)
                heightLeft -= pageHeight
            }

            pdf.save(`FICHA_${course?.code || 'CURSO'}.pdf`)
            toast.success("PDF descargado con éxito", { id: toastId })
        } catch (error) {
            console.error("PDF generation error:", error)
            toast.error("Error al generar el PDF", { id: toastId })
        } finally {
            noPrint.forEach((el: any) => el.style.display = '')
            pdfForceShow.forEach((el: any) => el.style.display = '')
        }
    }

    // Comprobar qué datos rápidos existen para mostrar en la barra de estadísticas
    const activeStatsCount = [
        course.duration && course.duration > 0,
        course.durationPeriod,
        course.startDate,
        course.modules && course.modules.length > 0,
        course.minStudents && course.minStudents > 0
    ].filter(Boolean).length;
    const hasQuickStats = activeStatsCount > 0;

    // Secciones dinámicas para el índice rápido
    const navItems = [
        { id: 'matricula', label: 'Precio e inscripción', mobileOnly: true },
        { id: 'descripcion', label: 'Descripción', mobileOnly: false },
        ...(course.modules && course.modules.length > 0
            ? [{ id: 'temario', label: `Temario (${course.modules.length})`, mobileOnly: false }]
            : []),
        ...(course.schedules && course.schedules.length > 0
            ? [{ id: 'horarios', label: 'Horarios', mobileOnly: false }]
            : []),
        ...(course.customHtml
            ? [{ id: 'info-extra', label: 'Detalles', mobileOnly: false }]
            : []),
        ...(course.showFaqs !== false && course.faqs && course.faqs.length > 0
            ? [{ id: 'faqs', label: 'Dudas (FAQ)', mobileOnly: false }]
            : []),
        { id: 'condiciones', label: 'Condiciones', mobileOnly: false },
    ];

    const scrollToSection = (sectionId: string) => {
        setActiveSection(sectionId);
        const target = document.getElementById(sectionId);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    // Precio resumido para la barra fija inferior en móvil
    const getMobileSummaryPrice = () => {
        if (course.affiliatePrice && course.affiliatePrice > 0) {
            const frac = getFractionInfo(course.affiliatePrice, course.paymentFrequency);
            return {
                label: 'Afiliados UGT',
                value: frac ? `${frac.mainDisplay} / plazo` : `${formatPrice(course.affiliatePrice)} €`
            };
        }
        if (course.availableForNonMembers !== false && course.price && course.price > 0) {
            const frac = getFractionInfo(course.price, course.paymentFrequency);
            return {
                label: 'Matrícula',
                value: frac ? `${frac.mainDisplay} / plazo` : `${formatPrice(course.price)} €`
            };
        }
        return {
            label: 'Tarifa',
            value: 'Consultar'
        };
    };
    const mobileSummaryPrice = getMobileSummaryPrice();

    return (
        <div id="public-course-landing" className="min-h-screen bg-slate-50/80 text-slate-900 pb-24 lg:pb-16 print:bg-white print:pb-0 font-sans antialiased">
            <style jsx global>{`
                #public-course-landing p,
                #public-course-landing .prose p {
                    text-align: justify;
                    text-justify: inter-word;
                }
                #public-course-landing .text-center,
                #public-course-landing .text-center p,
                #public-course-landing p.text-center {
                    text-align: center !important;
                }
                #public-course-landing .text-right,
                #public-course-landing .text-right p,
                #public-course-landing p.text-right {
                    text-align: right !important;
                }
                #public-course-landing .text-left,
                #public-course-landing p.text-left {
                    text-align: left !important;
                }
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .no-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
                @media print {
                    @page {
                        size: A4;
                        margin: 8mm;
                    }
                    body {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                        background-color: white !important;
                        font-size: 11px;
                        color: #0f172a;
                    }
                    .no-print {
                        display: none !important;
                    }
                    .pdf-force-show {
                        display: block !important;
                    }
                    #public-course-landing {
                        padding-bottom: 0 !important;
                        background-color: white !important;
                    }
                }
            `}</style>

            {/* Cabecera / Hero Banner Compacto y Estilizado */}
            <div className="bg-gradient-to-br from-red-600 via-red-700 to-red-900 text-white relative overflow-hidden shadow-lg print:shadow-none print:bg-red-800">
                {/* Patrón de fondo sutil */}
                <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 relative z-10">
                    {/* Barra superior de logotipo y acciones */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/15">
                        <div className="flex items-center gap-3">
                            <div className="bg-white p-1.5 rounded-xl shadow-md shrink-0">
                                <img
                                    src="/ugt-logo.png"
                                    alt="Logo UGT"
                                    className="h-8 sm:h-9 w-auto object-contain block"
                                    loading="eager"
                                />
                            </div>
                            <div>
                                <p className="text-sm sm:text-base font-black tracking-tight uppercase leading-none text-white">
                                    Servicios Públicos
                                </p>
                                <span className="text-[10px] font-bold text-red-200 tracking-widest uppercase mt-0.5 block">
                                    UGT Salamanca · Formación
                                </span>
                            </div>
                        </div>

                        {/* Botones de acción rápida */}
                        <div className="flex items-center gap-2 no-print self-end sm:self-auto">
                            <Button
                                variant="outline"
                                size="sm"
                                className="bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur-sm text-xs font-semibold h-9 px-3 rounded-xl transition-all"
                                onClick={() => window.print()}
                                title="Imprimir ficha del curso"
                            >
                                <Printer className="h-4 w-4 sm:mr-1.5" />
                                <span className="hidden sm:inline">Imprimir</span>
                            </Button>
                            <Button
                                size="sm"
                                className="bg-white hover:bg-slate-100 text-red-700 font-bold text-xs h-9 px-3.5 rounded-xl shadow-md transition-all"
                                onClick={handleExportPDF}
                                title="Descargar PDF oficial"
                            >
                                <ExternalLink className="h-4 w-4 sm:mr-1.5" />
                                <span className="hidden sm:inline">Descargar PDF</span>
                            </Button>
                        </div>
                    </div>

                    {/* Título, Badges e Imagen de Portada del Curso */}
                    <div className="pt-5 sm:pt-6 pb-2">
                        {course.imageUrl && !imageError ? (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 lg:gap-8">
                                {/* Columna Izquierda: Título y Metadatos */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 mb-2.5 sm:mb-3">
                                        <span className="bg-white/20 backdrop-blur-sm text-white text-[11px] font-bold px-2.5 py-0.5 rounded-lg uppercase tracking-wider border border-white/20">
                                            {course.code}
                                        </span>
                                        <span className="bg-white/15 text-red-100 text-[11px] font-semibold px-2.5 py-0.5 rounded-lg">
                                            Nivel {getSpanishLevel(course.level)}
                                        </span>
                                        {course.isActive === false ? (
                                            <span className="bg-amber-400 text-amber-950 text-[11px] font-bold px-2.5 py-0.5 rounded-lg flex items-center gap-1 shadow-sm">
                                                <AlertCircle className="h-3 w-3" /> Inscripciones Cerradas
                                            </span>
                                        ) : (
                                            <span className="bg-emerald-500 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-lg flex items-center gap-1 shadow-sm">
                                                <Sparkles className="h-3 w-3" /> Convocatoria Abierta
                                            </span>
                                        )}
                                    </div>

                                    <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-white">
                                        {course.title}
                                    </h1>
                                </div>

                                {/* Columna Derecha: Tarjeta Cuadrada 1:1 con la Imagen del Curso */}
                                <div className="shrink-0 flex justify-center sm:justify-end self-center sm:self-auto">
                                    <div className="w-28 h-28 sm:w-44 sm:h-44 md:w-56 md:h-56 lg:w-60 lg:h-60 rounded-2xl overflow-hidden bg-white/15 backdrop-blur-md p-1.5 border border-white/25 shadow-2xl transition-transform hover:scale-[1.02]">
                                        <img
                                            src={getSafeImageUrl(course.imageUrl)}
                                            alt={course.title}
                                            className="w-full h-full object-cover rounded-xl shadow-xs"
                                            loading="eager"
                                            referrerPolicy="no-referrer"
                                            onError={() => setImageError(true)}
                                        />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div>
                                <div className="flex flex-wrap items-center gap-2 mb-3">
                                    <span className="bg-white/20 backdrop-blur-sm text-white text-[11px] font-bold px-2.5 py-0.5 rounded-lg uppercase tracking-wider border border-white/20">
                                        {course.code}
                                    </span>
                                    <span className="bg-white/15 text-red-100 text-[11px] font-semibold px-2.5 py-0.5 rounded-lg">
                                        Nivel {getSpanishLevel(course.level)}
                                    </span>
                                    {course.isActive === false ? (
                                        <span className="bg-amber-400 text-amber-950 text-[11px] font-bold px-2.5 py-0.5 rounded-lg flex items-center gap-1 shadow-sm">
                                            <AlertCircle className="h-3 w-3" /> Inscripciones Cerradas
                                        </span>
                                    ) : (
                                        <span className="bg-emerald-500 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-lg flex items-center gap-1 shadow-sm">
                                            <Sparkles className="h-3 w-3" /> Convocatoria Abierta
                                        </span>
                                    )}
                                </div>

                                <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-white max-w-4xl">
                                    {course.title}
                                </h1>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Contenedor Principal */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6">

                {/* Barra de Fichas Rápidas (Quick Stats) - Se adapta dinámicamente según los datos existentes */}
                {hasQuickStats && (
                    <div className="-mt-5 relative z-20 mb-5">
                        <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/70 border border-slate-100 p-2.5 sm:p-4 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3 print:border-slate-300 print:shadow-none">
                            {course.duration && course.duration > 0 ? (
                                <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-2.5 rounded-xl bg-slate-50/80 border border-slate-100/80 min-w-0">
                                    <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-lg sm:rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                        <Clock className="h-4 w-4 sm:h-5 sm:w-5" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-normal sm:tracking-wider leading-tight break-words">Duración</p>
                                        <p className="text-xs sm:text-sm md:text-base font-extrabold text-slate-800 leading-snug break-words">{course.duration}h lectivas</p>
                                    </div>
                                </div>
                            ) : null}

                            {course.durationPeriod ? (
                                <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-2.5 rounded-xl bg-slate-50/80 border border-slate-100/80 min-w-0">
                                    <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-lg sm:rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                                        <Calendar className="h-4 w-4 sm:h-5 sm:w-5" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-normal sm:tracking-wider leading-tight break-words">Período</p>
                                        <p className="text-xs sm:text-sm md:text-base font-extrabold text-slate-800 leading-snug break-words">{course.durationPeriod}</p>
                                    </div>
                                </div>
                            ) : null}

                            {course.startDate ? (
                                <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-2.5 rounded-xl bg-slate-50/80 border border-slate-100/80 min-w-0">
                                    <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-lg sm:rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                                        <Calendar className="h-4 w-4 sm:h-5 sm:w-5" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-normal sm:tracking-wider leading-tight break-words">Fecha de Inicio</p>
                                        <p className="text-xs sm:text-sm md:text-base font-extrabold text-slate-800 leading-snug break-words">
                                            {formatCourseStartDate(course.startDate, course.startDateHasDay)}
                                        </p>
                                    </div>
                                </div>
                            ) : null}

                            {course.modules && course.modules.length > 0 ? (
                                <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-2.5 rounded-xl bg-slate-50/80 border border-slate-100/80 min-w-0">
                                    <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-lg sm:rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                                        <Layers className="h-4 w-4 sm:h-5 sm:w-5" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-normal sm:tracking-wider leading-tight break-words">Temario</p>
                                        <p className="text-xs sm:text-sm md:text-base font-extrabold text-slate-800 leading-snug break-words">
                                            {course.modules.length} {course.modules.length === 1 ? 'Módulo' : 'Módulos'}
                                        </p>
                                    </div>
                                </div>
                            ) : null}

                            {course.minStudents && course.minStudents > 0 ? (
                                <div className={`flex items-center gap-2 sm:gap-3 p-2 sm:p-2.5 rounded-xl bg-amber-50/60 border border-amber-200/70 min-w-0 ${activeStatsCount % 2 !== 0 ? 'col-span-2 sm:col-span-1' : ''}`}>
                                    <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-lg sm:rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                                        <Users className="h-4 w-4 sm:h-5 sm:w-5" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] sm:text-[11px] font-bold text-amber-800 uppercase tracking-normal sm:tracking-wider leading-tight break-words">Grupo Mínimo</p>
                                        <p className="text-xs sm:text-sm md:text-base font-extrabold text-amber-950 leading-snug break-words">{course.minStudents} alumnos</p>
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </div>
                )}

                {/* Índice Rápido Sticky de Contenidos */}
                <nav aria-label="Índice del curso" className={`sticky top-2 z-30 no-print mb-5 ${!hasQuickStats ? 'mt-5' : ''}`}>
                    <div className="bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-md shadow-slate-200/50 rounded-2xl p-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                        {navItems.map((item) => {
                            const isActive = activeSection === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => scrollToSection(item.id)}
                                    className={`${item.mobileOnly ? 'lg:hidden' : ''} shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                                        isActive
                                            ? 'bg-red-600 text-white shadow-sm'
                                            : item.id === 'matricula'
                                                ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-100'
                                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                    }`}
                                >
                                    {item.label}
                                </button>
                            );
                        })}
                    </div>
                </nav>

                {/* Rejilla de Dos Columnas: En móvil aparece primero Inversión/Matrícula; en desktop queda a la derecha */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-start">

                    {/* COLUMNA IZQUIERDA: Información del Programa (2 columnas en desktop, debajo en móvil) */}
                    <div className="order-2 lg:order-1 lg:col-span-2 space-y-6">

                        {/* Card: Descripción del Programa */}
                        <Card id="descripcion" className="scroll-mt-20 border-none shadow-sm rounded-2xl bg-white overflow-hidden border border-slate-100/80">
                            <CardHeader className="bg-slate-50/70 border-b border-slate-100 py-4 px-6">
                                <div className="flex items-center gap-2 text-slate-700 text-xs font-bold uppercase tracking-wider">
                                    <ShieldCheck className="h-4 w-4 text-red-600" />
                                    Descripción del Programa
                                </div>
                            </CardHeader>
                            <CardContent className="p-6 sm:p-7">
                                <p className="text-slate-700 text-base leading-relaxed whitespace-pre-wrap text-justify">
                                    {course.publicDescription || course.description || "Este programa formativo ofrece una capacitación completa y actualizada adaptada a las necesidades de los profesionales y opositores. Contacta con nosotros para consultar el programa detallado."}
                                </p>

                                {/* Bloque: Beneficios / ¿Qué aprenderás? (Solo si existen) */}
                                {benefitsList.length > 0 && (
                                    <div className="mt-8 pt-6 border-t border-slate-100">
                                        <h3 className="text-slate-900 font-extrabold text-lg mb-4 flex items-center gap-2">
                                            <div className="h-6 w-6 bg-red-600 text-white rounded-lg flex items-center justify-center font-bold text-xs">✓</div>
                                            ¿Qué aprenderás con este curso?
                                        </h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {benefitsList.map((benefit, i) => (
                                                <div key={i} className="flex items-start gap-2.5 p-3.5 bg-slate-50/80 rounded-xl border border-slate-100">
                                                    <CheckCircle2 className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                                                    <span className="text-slate-700 text-xs sm:text-sm font-medium leading-snug">{benefit}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Card: Módulos / Temario (Solo si existen) */}
                        {course.modules && course.modules.length > 0 && (
                            <Card id="temario" className="scroll-mt-20 border-none shadow-sm rounded-2xl bg-white overflow-hidden border border-slate-100/80">
                                <CardHeader className="bg-slate-50/70 border-b border-slate-100 py-4 px-6">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-slate-700 text-xs font-bold uppercase tracking-wider">
                                            <BookOpen className="h-4 w-4 text-indigo-600" />
                                            Contenido y Módulos
                                        </div>
                                        <Badge variant="secondary" className="text-[10px] font-bold">
                                            {course.modules.length} {course.modules.length === 1 ? 'módulo' : 'módulos'}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-6 space-y-3">
                                    {course.modules.map((module, i) => {
                                        const isExtra = i >= 4;
                                        return (
                                            <div
                                                key={i}
                                                className={`${isExtra && !showAllModules ? 'hidden pdf-force-show' : ''} p-4 rounded-xl bg-slate-50/60 border border-slate-100/80 hover:border-slate-200 transition-all flex items-start gap-3`}
                                            >
                                                <div className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-700 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                                                    {i + 1}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-bold text-slate-900 text-sm sm:text-base leading-snug">{module.title}</h4>
                                                    {module.description && (
                                                        <p className="text-slate-500 text-xs mt-1 leading-relaxed text-justify">{module.description}</p>
                                                    )}
                                                    {module.teacher?.name && (
                                                        <p className="text-slate-400 text-[11px] mt-1.5 font-medium flex items-center gap-1">
                                                            <User className="h-3 w-3" /> Docente: {module.teacher.name}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {course.modules.length > 4 && (
                                        <button
                                            type="button"
                                            onClick={() => setShowAllModules((prev) => !prev)}
                                            className="no-print w-full mt-2 py-2.5 px-4 rounded-xl border border-indigo-200/80 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                        >
                                            {showAllModules ? (
                                                <>
                                                    <ChevronUp className="h-4 w-4" />
                                                    <span>Mostrar menos módulos</span>
                                                </>
                                            ) : (
                                                <>
                                                    <ChevronDown className="h-4 w-4" />
                                                    <span>Ver los {course.modules.length - 4} módulos restantes</span>
                                                </>
                                            )}
                                        </button>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        {/* Card: Días y Horarios de Clase (Solo si existen) */}
                        {course.schedules && course.schedules.length > 0 && (
                            <Card id="horarios" className="scroll-mt-20 border-none shadow-sm rounded-2xl bg-white overflow-hidden border border-slate-100/80">
                                <CardHeader className="bg-slate-50/70 border-b border-slate-100 py-4 px-6">
                                    <div className="flex items-center gap-2 text-slate-700 text-xs font-bold uppercase tracking-wider">
                                        <Clock className="h-4 w-4 text-blue-600" />
                                        Días y Horarios de Clase
                                    </div>
                                </CardHeader>
                                <CardContent className="p-6 space-y-3">
                                    {course.schedules.map((schedule, i) => (
                                        <div
                                            key={i}
                                            className="p-4 rounded-xl bg-blue-50/30 border border-blue-100/60 flex items-center justify-between gap-4"
                                        >
                                            <div className="space-y-0.5">
                                                <p className="text-xs font-black uppercase text-blue-700 tracking-wider">
                                                    Sesión programada
                                                </p>
                                                <p className="text-sm sm:text-base font-bold text-slate-900">
                                                    {getSpanishSchedule(schedule, course.startDate)}
                                                </p>
                                                {schedule.classroom && (
                                                    <p className="text-xs text-slate-500 flex items-center gap-1 pt-0.5">
                                                        <Info className="h-3.5 w-3.5 text-slate-400" /> Aula / Lugar: {schedule.classroom}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}

                        {/* Bloque HTML Personalizado (si existe) */}
                        {course.customHtml && (
                            <Card id="info-extra" className="scroll-mt-20 border-none shadow-sm rounded-2xl bg-white overflow-hidden border border-slate-100/80">
                                <CardContent className="p-6 sm:p-7">
                                    <div
                                        className="prose prose-sm max-w-none text-slate-700 [&_p]:text-justify"
                                        dangerouslySetInnerHTML={{ __html: course.customHtml }}
                                    />
                                </CardContent>
                            </Card>
                        )}

                        {/* Bloque de Preguntas Frecuentes (FAQ) */}
                        {course.showFaqs !== false && course.faqs && course.faqs.length > 0 && (
                            <div id="faqs" className="scroll-mt-20">
                                <FaqAccordion
                                    faqs={course.faqs}
                                    title="Preguntas frecuentes"
                                    subtitle="Resolvemos las dudas más habituales sobre este curso."
                                />
                            </div>
                        )}

                        {/* Card: Condiciones de Inscripción y Contratación (Compacta y desplegable en pantalla, completa al imprimir/PDF) */}
                        <Card id="condiciones" className="scroll-mt-20 border-none shadow-sm rounded-2xl bg-white overflow-hidden border border-slate-100/80">
                            <CardHeader className="bg-slate-50/70 border-b border-slate-100 py-4 px-6">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                    <div className="flex items-center gap-2 text-slate-700 text-xs font-bold uppercase tracking-wider">
                                        <FileText className="h-4 w-4 text-red-600" />
                                        Condiciones de Inscripción y Contratación
                                    </div>
                                    <a
                                        href="https://sites.google.com/view/sp-formacinsalamanca/cursos/terminos-legales/condiciones-inscripci%C3%B3n?authuser=0"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-[11px] font-bold text-red-600 hover:text-red-700 hover:underline inline-flex items-center gap-1 transition-colors self-start sm:self-auto"
                                    >
                                        <span>Consultar normativa completa</span>
                                        <ExternalLink className="h-3 w-3 shrink-0" />
                                    </a>
                                </div>
                            </CardHeader>
                            <CardContent className="p-6 sm:p-7 space-y-4">
                                <p className="text-slate-700 text-xs sm:text-sm leading-relaxed text-justify">
                                    La inscripción y participación en esta acción formativa organizada por <strong>UGT Servicios Públicos Salamanca</strong> está sujeta a las condiciones generales de matrícula, reserva de plaza, grupo mínimo, derecho de desistimiento (14 días) y devolución.
                                </p>

                                <button
                                    type="button"
                                    onClick={() => setShowConditionsDetail((prev) => !prev)}
                                    className="no-print w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                                >
                                    {showConditionsDetail ? (
                                        <>
                                            <ChevronUp className="h-4 w-4 text-red-600" />
                                            <span>Ocultar detalle de condiciones</span>
                                        </>
                                    ) : (
                                        <>
                                            <ChevronDown className="h-4 w-4 text-red-600" />
                                            <span>Ver resumen de condiciones (4 puntos clave)</span>
                                        </>
                                    )}
                                </button>

                                <div className={`${showConditionsDetail ? 'block' : 'hidden pdf-force-show'} space-y-4`}>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                        <div className="p-3.5 bg-slate-50/90 rounded-xl border border-slate-100 space-y-1">
                                            <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                                                <span className="h-2 w-2 rounded-full bg-red-600 inline-block"></span>
                                                Preinscripción y Reserva
                                            </p>
                                            <p className="text-[11px] text-slate-600 leading-snug">
                                                La reserva online constituye una plaza provisional hasta la verificación del abono bancario correspondiente dentro del plazo establecido.
                                            </p>
                                        </div>

                                        <div className="p-3.5 bg-slate-50/90 rounded-xl border border-slate-100 space-y-1">
                                            <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                                                <span className="h-2 w-2 rounded-full bg-red-600 inline-block"></span>
                                                Grupo Mínimo de Alumnos
                                            </p>
                                            <p className="text-[11px] text-slate-600 leading-snug">
                                                La celebración del curso queda condicionada a alcanzar el número mínimo de participantes necesario para la viabilidad pedagógica del grupo.
                                            </p>
                                        </div>

                                        <div className="p-3.5 bg-slate-50/90 rounded-xl border border-slate-100 space-y-1">
                                            <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                                                <span className="h-2 w-2 rounded-full bg-red-600 inline-block"></span>
                                                Derecho de Desistimiento
                                            </p>
                                            <p className="text-[11px] text-slate-600 leading-snug">
                                                Conforme a la normativa vigente en materia de consumidores, dispones de 14 días naturales para desistir de la contratación realizada.
                                            </p>
                                        </div>

                                        <div className="p-3.5 bg-slate-50/90 rounded-xl border border-slate-100 space-y-1">
                                            <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                                                <span className="h-2 w-2 rounded-full bg-red-600 inline-block"></span>
                                                Baja Voluntaria y Devolución
                                            </p>
                                            <p className="text-[11px] text-slate-600 leading-snug">
                                                Reintegro íntegro si el curso no llega a iniciarse por causas imputables a la organización, conforme a la política general de bajas.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="pt-1">
                                        <a
                                            href="https://sites.google.com/view/sp-formacinsalamanca/cursos/terminos-legales/condiciones-inscripci%C3%B3n?authuser=0"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full py-2.5 px-4 bg-slate-50 hover:bg-red-50 text-slate-700 hover:text-red-700 border border-slate-200 hover:border-red-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all text-center"
                                        >
                                            <FileText className="h-4 w-4 text-red-600 shrink-0" />
                                            <span>Leer el documento oficial de Condiciones de Inscripción y Contratación</span>
                                            <ExternalLink className="h-3.5 w-3.5 opacity-70 shrink-0" />
                                        </a>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* COLUMNA DERECHA: Sidebar CTA / Tarjeta de Matrícula e Inversión (primero en móvil) */}
                    <div id="matricula" className="order-1 lg:order-2 scroll-mt-20 space-y-6">
                        <Card className="border-none shadow-xl shadow-slate-200/80 bg-white rounded-3xl overflow-hidden border border-slate-100 lg:sticky lg:top-20">
                            <div className="bg-red-600 h-2 w-full" />
                            <CardContent className="p-5 sm:p-7 space-y-5">

                                {/* Título de la tarjeta y Botón Inscribirme Online al principio */}
                                <div className="space-y-3 pb-3 border-b border-slate-100">
                                    <div className="flex items-center justify-between">
                                        <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                                            Inversión y Matrícula
                                        </p>
                                        {course.isActive !== false && (
                                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                                <Sparkles className="h-2.5 w-2.5" /> Plazas Abiertas
                                            </span>
                                        )}
                                    </div>

                                    {course.isActive !== false && (
                                        <Link href={`/p/${course.id}/enroll`} className="w-full block no-print">
                                            <Button
                                                type="button"
                                                className="w-full min-h-11 bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm rounded-2xl shadow-md shadow-red-200 transition-all flex items-center justify-center gap-2 px-4 py-2.5 text-center active:scale-[0.98]"
                                            >
                                                <CheckCircle2 className="h-4 w-4 shrink-0" />
                                                <span>Inscribirme Online</span>
                                            </Button>
                                        </Link>
                                    )}
                                </div>

                                {/* Banner de Oferta Especial destacado arriba si existe */}
                                {course.hasOffer && (
                                    <div className="p-3.5 rounded-2xl border-2 border-orange-300 bg-gradient-to-br from-orange-50 to-amber-50 space-y-1.5">
                                        <div className="flex items-start gap-2.5">
                                            <div className="h-8 w-8 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                                                <span className="text-base leading-none">🎁</span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <p className="text-xs font-black text-orange-900 leading-snug">
                                                        {course.offerTitle || '¡Oferta Especial!'}
                                                    </p>
                                                    {course.offerBadge && (
                                                        <span className="px-1.5 py-0.5 rounded-md bg-orange-500 text-white text-[9px] font-black uppercase tracking-wide shrink-0">
                                                            {course.offerBadge}
                                                        </span>
                                                    )}
                                                </div>
                                                {course.offerDescription && (
                                                    <p className="text-[11px] text-orange-800 font-medium leading-snug mt-1">
                                                        {course.offerDescription}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Bloques de Precios: Diseño vertical anti-desbordamiento */}
                                <div className="space-y-3">
                                    {/* Precio Afiliados UGT */}
                                    <div className={`p-4 rounded-2xl border transition-all text-center ${course.affiliatePrice && course.affiliatePrice > 0 ? 'bg-emerald-50/70 border-emerald-200/80' : 'bg-slate-50 border-slate-100 opacity-60'}`}>
                                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider mb-1.5">
                                            <Award className="h-3 w-3" /> Tarifa Afiliados UGT
                                        </div>
                                        {course.hasRegistrationFee && (
                                            <div className="mb-2">
                                                {(course.affiliateRegistrationFee || 0) > 0 ? (
                                                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-200/80 text-emerald-900 text-[11px] font-bold">
                                                        Matrícula inicial: {formatPrice(course.affiliateRegistrationFee)} €
                                                    </span>
                                                ) : (
                                                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-200/80 text-emerald-900 text-[11px] font-black tracking-wide">
                                                        🎉 Matrícula GRATIS para afiliados
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                        {course.affiliatePrice && course.affiliatePrice > 0 ? (
                                            (() => {
                                                const frac = getFractionInfo(course.affiliatePrice, course.paymentFrequency);
                                                if (frac) {
                                                    return (
                                                        <div className="space-y-1">
                                                            <p className="text-3xl sm:text-4xl font-black text-emerald-700 tracking-tight">
                                                                {frac.mainDisplay} <span className="text-xs font-bold text-emerald-800">/ plazo</span>
                                                            </p>
                                                            <div className="inline-block px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-[11px] font-bold">
                                                                {course.hasRegistrationFee ? `A partir de matrícula: ` : ''}{frac.count} plazos de {frac.mainDisplay}
                                                            </div>
                                                            <p className="text-[11px] font-semibold text-emerald-800/80 pt-0.5">
                                                                {course.hasRegistrationFee
                                                                    ? `Total: ${formatPrice((course.affiliateRegistrationFee || 0) + frac.totalPrice)} € (Matrícula + ${frac.count} plazos)`
                                                                    : `Total del curso: ${formatPrice(frac.totalPrice)} €`}
                                                            </p>
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <div className="space-y-0.5">
                                                        <p className="text-3xl sm:text-4xl font-black text-emerald-700 tracking-tight">
                                                            {formatPrice(course.affiliatePrice)} €
                                                        </p>
                                                        <p className="text-xs font-semibold text-emerald-800/80">
                                                            {[getPriceUnitLabel(course.priceUnit), getFrequencyLabel(course.paymentFrequency)].filter(Boolean).join(' · ') || 'Precio total'}
                                                            {course.hasRegistrationFee && ' (tras matrícula inicial)'}
                                                        </p>
                                                    </div>
                                                );
                                            })()
                                        ) : (
                                            <p className="text-base font-bold text-slate-500 py-1 italic">Consultar precio</p>
                                        )}
                                    </div>

                                    {/* Precio General (No Afiliados) — únicamente visible si el curso está disponible para no afiliados */}
                                    {course.availableForNonMembers !== false && (
                                        <div className={`p-3.5 rounded-2xl border text-center ${course.price && course.price > 0 ? 'bg-slate-50 border-slate-200/70' : 'bg-slate-50 border-slate-100 opacity-60'}`}>
                                            <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                                Precio General (No Afiliados)
                                            </p>
                                            {course.hasRegistrationFee && (
                                                <div className="mb-2">
                                                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-200/80 text-slate-800 text-[11px] font-bold">
                                                        Matrícula inicial: {formatPrice(course.registrationFee || 0)} €
                                                    </span>
                                                </div>
                                            )}
                                            {course.price && course.price > 0 ? (
                                                (() => {
                                                    const frac = getFractionInfo(course.price, course.paymentFrequency);
                                                    if (frac) {
                                                        return (
                                                            <div className="space-y-1">
                                                                <p className="text-2xl font-black text-slate-900 tracking-tight">
                                                                    {frac.mainDisplay} <span className="text-xs font-medium text-slate-500">/ plazo</span>
                                                                </p>
                                                                <p className="text-xs font-medium text-slate-600">
                                                                    {course.hasRegistrationFee
                                                                        ? `Total: ${formatPrice((course.registrationFee || 0) + frac.totalPrice)} € (Matrícula + ${frac.count} plazos)`
                                                                        : `Total: ${formatPrice(frac.totalPrice)} € (${frac.count} plazos de ${frac.mainDisplay})`}
                                                                </p>
                                                            </div>
                                                        );
                                                    }
                                                    return (
                                                        <div className="space-y-0.5">
                                                            <p className="text-2xl font-black text-slate-900 tracking-tight">
                                                                {formatPrice(course.price)} €
                                                            </p>
                                                            <p className="text-xs font-medium text-slate-500">
                                                                {[getPriceUnitLabel(course.priceUnit), getFrequencyLabel(course.paymentFrequency)].filter(Boolean).join(' · ') || 'Precio total'}
                                                                {course.hasRegistrationFee && ' (tras matrícula inicial)'}
                                                            </p>
                                                        </div>
                                                    );
                                                })()
                                            ) : (
                                                <p className="text-sm font-bold text-slate-400 py-0.5 italic">Consultar</p>
                                            )}
                                        </div>
                                    )}

                                    {/* Panel de afiliación — solo si el curso no está disponible para no afiliados */}
                                    {course.availableForNonMembers === false && (
                                        <div className="p-4 rounded-2xl border border-red-100 bg-red-50/60 space-y-3">
                                            <div className="flex items-start gap-2.5">
                                                <div className="h-8 w-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                                                    <Award className="h-4 w-4" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-black text-red-900 leading-snug">
                                                        Programa orientado a afiliados UGT
                                                    </p>
                                                    <p className="text-[11px] text-red-700 mt-0.5 leading-snug">
                                                        Para acceder a las tarifas especiales y participar en este programa, necesitas estar afiliado/a a UGT.
                                                    </p>
                                                </div>
                                            </div>
                                            <a
                                                href="https://ugt-sp.es/afiliate/"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors"
                                            >
                                                <ExternalLink className="h-3.5 w-3.5" />
                                                Afíliate a UGT
                                            </a>
                                            <div className="pt-1 border-t border-red-100 space-y-1.5">
                                                <p className="text-[10px] font-black text-red-800 uppercase tracking-wider">¿Tienes dudas? Contacta con nosotros</p>
                                                <a href="tel:923271947" className="flex items-center gap-1.5 text-[11px] font-semibold text-red-700 hover:text-red-900 transition-colors">
                                                    <Phone className="h-3.5 w-3.5 shrink-0" />
                                                    923 271 947
                                                </a>
                                                <a href="mailto:ugt@salamanca.ugt.org" className="flex items-center gap-1.5 text-[11px] font-semibold text-red-700 hover:text-red-900 transition-colors">
                                                    <Mail className="h-3.5 w-3.5 shrink-0" />
                                                    ugt@salamanca.ugt.org
                                                </a>
                                            </div>
                                        </div>
                                    )}

                                    {/* Panel de descuentos aplicables */}
                                    {course.hasDiscounts && (
                                        <div className="p-4 rounded-2xl border border-emerald-100 bg-emerald-50/60 space-y-2.5">
                                            <div className="flex items-center gap-2">
                                                <div className="h-7 w-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                                                    <Percent className="h-3.5 w-3.5" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-black text-emerald-900 leading-none">
                                                        Descuentos Especiales Disponibles
                                                    </p>
                                                    <p className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                                                        Opciones aplicables al matricularte:
                                                    </p>
                                                </div>
                                            </div>

                                            {getDiscountRules().length > 0 ? (
                                                <div className="space-y-1.5 pt-1 border-t border-emerald-200/50">
                                                    {getDiscountRules().map((r, i) => (
                                                        <div key={r.id || i} className="flex items-start gap-2 text-[11px] text-emerald-900 bg-white/70 p-2 rounded-xl border border-emerald-100">
                                                            <span className="font-black px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] shrink-0">
                                                                -{r.percentage}%
                                                            </span>
                                                            <span className="font-medium leading-tight">{r.concept}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-[11px] text-emerald-700 font-medium leading-snug">
                                                    {course.discountDescription || "Descuentos disponibles por haber cursado previamente este programa, antigüedad de afiliación u otros conceptos."}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {/* Requisito de grupo mínimo compacto */}
                                    {course.minStudents && course.minStudents > 0 && (
                                        <div className="px-3 py-2 bg-amber-50/80 border border-amber-200/80 rounded-xl flex items-center gap-2">
                                            <Users className="h-3.5 w-3.5 text-amber-800 shrink-0" />
                                            <p className="text-[11px] text-amber-950 leading-snug">
                                                <span className="font-bold">Grupo mínimo:</span> {course.minStudents} alumnos para iniciar el curso.
                                            </p>
                                        </div>
                                    )}

                                </div>{/* end space-y-3 precios */}

                                {/* Características / Incluye */}
                                <div className="space-y-2.5 pt-2 border-t border-slate-100 text-xs text-slate-600 font-medium">
                                    {featuresList.length > 0 ? (
                                        featuresList.map((feature, i) => (
                                            <div key={i} className="flex items-center gap-2.5">
                                                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                                                <span>{feature}</span>
                                            </div>
                                        ))
                                    ) : (
                                        <>
                                            {(course.hasCertificate ?? true) && (
                                                <div className="flex items-center gap-2.5">
                                                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                                                    <span>Certificado de aprovechamiento</span>
                                                </div>
                                            )}
                                            {(course.hasMaterials ?? true) && (
                                                <div className="flex items-center gap-2.5">
                                                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                                                    <span>Material y temario incluido</span>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>

                                {/* Acciones y Botones Principales */}
                                <div className="no-print space-y-3 pt-2">
                                    {course.isActive === false ? (
                                        <div className="space-y-3">
                                            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-center">
                                                <p className="text-xs font-black text-amber-800 uppercase tracking-wide flex items-center justify-center gap-1.5">
                                                    <AlertCircle className="h-4 w-4" /> Inscripciones Cerradas
                                                </p>
                                                <p className="text-[11px] text-amber-700 mt-1 leading-snug">
                                                    Este curso ha concluido o no dispone de plazas abiertas en este momento.
                                                </p>
                                            </div>
                                            <Button
                                                className="w-full min-h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 px-3 py-3 text-center whitespace-normal leading-snug"
                                                onClick={handleInterest}
                                            >
                                                <MessageSquare className="h-4 w-4 shrink-0" />
                                                <span>Consultar próximas convocatorias por WhatsApp</span>
                                            </Button>
                                        </div>
                                    ) : (
                                        <>
                                            <Button
                                                className="w-full min-h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-2xl shadow-md shadow-emerald-100 transition-all active:scale-[0.98] flex items-center justify-center gap-2 px-4 py-3 text-center whitespace-normal leading-snug"
                                                onClick={handleInterest}
                                            >
                                                <MessageSquare className="h-4 w-4 shrink-0" />
                                                <span>Reservar / Consultar por WhatsApp</span>
                                            </Button>

                                            <div className="hidden lg:flex relative py-1 items-center">
                                                <div className="flex-grow border-t border-slate-200"></div>
                                                <span className="flex-shrink mx-3 text-[9px] font-black text-slate-400 uppercase tracking-widest">O BIEN</span>
                                                <div className="flex-grow border-t border-slate-200"></div>
                                            </div>

                                            <Link href={`/p/${course.id}/enroll`} className="hidden lg:block w-full no-print">
                                                <Button
                                                    variant="outline"
                                                    className="w-full min-h-12 border-2 border-red-600 text-red-600 hover:bg-red-50 font-bold text-xs sm:text-sm rounded-2xl transition-all shadow-sm flex items-center justify-center gap-2 px-4 py-3 text-center whitespace-normal leading-snug"
                                                >
                                                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                                                    <span>Inscribirme Online</span>
                                                </Button>
                                            </Link>
                                        </>
                                    )}

                                    {/* Enlace a convocatoria oficial si existe */}
                                    {course.callUrl && (
                                        <Button
                                            variant="outline"
                                            className="w-full min-h-11 border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold text-xs rounded-2xl transition-all flex items-center justify-center gap-1.5"
                                            onClick={() => window.open(course.callUrl, '_blank')}
                                        >
                                            <FileText className="h-4 w-4" /> Ver Convocatoria Oficial
                                        </Button>
                                    )}
                                </div>

                                {/* Información de Contacto de Formación */}
                                <div className="pt-4 border-t border-slate-100 space-y-2 text-xs">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        Contacto UGT Formación
                                    </p>
                                    <div className="space-y-1 text-slate-600">
                                        <a href="mailto:formacion.salamanca@ugt-sp.ugt.org" className="text-red-600 hover:underline font-medium block truncate text-[11px]">
                                            formacion.salamanca@ugt-sp.ugt.org
                                        </a>
                                        <p className="font-bold text-slate-800 text-[11px] pt-1">
                                            Teléfono: +34 600 43 71 34
                                        </p>
                                    </div>
                                </div>

                                <div className="pt-3 border-t border-slate-100 text-center">
                                    <a
                                        href="https://sites.google.com/view/sp-formacinsalamanca/cursos/terminos-legales/condiciones-inscripci%C3%B3n?authuser=0"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-[11px] font-semibold text-slate-500 hover:text-red-600 inline-flex items-center gap-1 transition-colors"
                                    >
                                        <FileText className="h-3 w-3 text-slate-400" />
                                        <span>Condiciones de inscripción y contratación</span>
                                        <ExternalLink className="h-2.5 w-2.5 opacity-70" />
                                    </a>
                                </div>

                            </CardContent>
                        </Card>
                    </div>

                </div>
            </div>

            {/* Footer Institucional con Enlaces y Protección de Datos */}
            <footer className="mt-16 border-t border-slate-200/80 bg-slate-100/70 py-8 no-print text-slate-600 text-xs">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-5">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-slate-200">
                        <div className="flex items-center gap-3">
                            <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-200 shrink-0">
                                <img
                                    src="/ugt-logo.png"
                                    alt="Logo UGT"
                                    className="h-8 w-auto object-contain"
                                />
                            </div>
                            <div>
                                <p className="font-extrabold text-slate-800 text-sm uppercase tracking-tight">
                                    Servicios Públicos UGT Salamanca
                                </p>
                                <p className="text-[11px] text-slate-500 font-medium">
                                    Portal Oficial de Formación y Oposiciones · UGT Salamanca
                                </p>
                            </div>
                        </div>

                        <div className="text-xs text-slate-500 font-medium text-center sm:text-right">
                            <p>© {currentYear} UGT Salamanca · C/ Gran Vía, 79-81 · 37001 Salamanca</p>
                        </div>
                    </div>

                    {/* Bloque Resumido RGPD y Condiciones de Contratación */}
                    <div
                        role="note"
                        aria-label="Condiciones de inscripción y contratación"
                        className="p-3.5 sm:p-4 border border-[#e5e5e7] border-l-4 border-l-[#e4002b] rounded-lg bg-[#fafafa] text-[#38383d] text-xs sm:text-[13px] leading-relaxed text-justify"
                    >
                        <strong className="text-[#1e1e24] font-bold">Condiciones de inscripción y contratación. </strong>
                        La participación en las actividades formativas de UGT Servicios Públicos Salamanca está regulada por las normas de preinscripción, reserva de plaza, grupo mínimo, precios bonificados, baja voluntaria y derecho legal de desistimiento de 14 días naturales.{" "}
                        <a
                            href="https://sites.google.com/view/sp-formacinsalamanca/cursos/terminos-legales/condiciones-inscripci%C3%B3n?authuser=0"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#b00020] font-bold underline underline-offset-2 hover:text-red-800 inline-flex items-center gap-1"
                        >
                            Consulta el documento íntegro de condiciones de inscripción y contratación
                            <ExternalLink className="h-3.5 w-3.5 inline shrink-0" />
                        </a>.
                    </div>

                    <div
                        role="note"
                        aria-label="Información resumida sobre protección de datos"
                        className="mt-3 p-3.5 sm:p-4 border border-[#e5e5e7] border-l-4 border-l-[#e4002b] rounded-lg bg-[#fafafa] text-[#38383d] text-xs sm:text-[13px] leading-relaxed text-justify"
                    >
                        <strong className="text-[#1e1e24] font-bold">Protección de datos. </strong>
                        Responsable: Unión General de Trabajadores de Servicios Públicos (CIF G-78085149). Tus datos se tratarán para gestionar tu inscripción y, en su caso, la organización, desarrollo y seguimiento de la acción formativa, acceso a plataformas, emisión de certificados y las gestiones legalmente necesarias asociadas a la formación. La base jurídica es tu consentimiento, la ejecución de la relación formativa y el cumplimiento de las obligaciones legales aplicables. Podrán comunicarse datos a estructuras de UGT y a las Administraciones Públicas cuando resulte necesario. Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a{" "}
                        <a href="mailto:dpo@ugt-sp.eu" className="text-[#b00020] font-bold underline underline-offset-2 hover:text-red-800">
                            dpo@ugt-sp.eu
                        </a>.{" "}
                        <a
                            href="https://ugtsanidadsalamanca.github.io/-rgpd-formacion/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#b00020] font-bold underline underline-offset-2 hover:text-red-800 inline-flex items-center gap-1"
                        >
                            Consulta la información completa sobre protección de datos
                            <ExternalLink className="h-3.5 w-3.5 inline shrink-0" />
                        </a>.
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500 text-center sm:text-left">
                        <p className="flex items-center justify-center gap-1 font-medium">
                            <Lock className="h-3 w-3 text-emerald-600" /> Tratamiento de datos conforme a RGPD y LOPDGDD
                        </p>
                        <p className="text-slate-400">
                            Contacto DPO: <a href="mailto:dpo@ugt-sp.eu" className="hover:underline text-slate-600">dpo@ugt-sp.eu</a>
                        </p>
                    </div>
                </div>
            </footer>

            {/* Barra Inferior Fija en Móvil para Acceso Rápido a Inscripción y Tarifa */}
            <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden no-print bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_20px_rgba(15,23,42,0.08)] px-4 py-2.5">
                <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={() => scrollToSection('matricula')}
                        className="min-w-0 text-left flex-1 cursor-pointer"
                    >
                        <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                {mobileSummaryPrice.label}
                            </span>
                            {course.hasOffer && (
                                <span className="px-1.5 py-0.5 rounded bg-orange-500 text-white text-[9px] font-black uppercase">
                                    {course.offerBadge || 'Oferta'}
                                </span>
                            )}
                            {course.hasDiscounts && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold">
                                    Dto.
                                </span>
                            )}
                        </div>
                        <p className="text-base font-black text-slate-900 leading-tight truncate">
                            {mobileSummaryPrice.value}
                        </p>
                    </button>

                    {course.isActive !== false ? (
                        <Link href={`/p/${course.id}/enroll`} className="shrink-0">
                            <Button
                                type="button"
                                className="h-10 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-md shadow-red-200 px-4 flex items-center gap-1.5 active:scale-[0.98]"
                            >
                                <CheckCircle2 className="h-4 w-4 shrink-0" />
                                <span>Inscribirme Online</span>
                            </Button>
                        </Link>
                    ) : (
                        <Button
                            type="button"
                            onClick={handleInterest}
                            className="h-10 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md px-4 flex items-center gap-1.5 shrink-0"
                        >
                            <MessageSquare className="h-4 w-4 shrink-0" />
                            <span>Consultar</span>
                        </Button>
                    )}
                </div>
            </div>
        </div>
    )
}
