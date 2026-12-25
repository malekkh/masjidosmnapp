import type { Metadata } from "next";
import Image from "next/image";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import emblem from "../../../public/logo.jpg";

export const metadata: Metadata = {
  title: "نبذة عن المسجد | مسجد عثمان بن عفان",
  description: "تأسَّس مسجد عثمان بن عفان رضي الله عنه في برقايل - عكار عام 1993م، ليكون منارةً للعلم والإيمان.",
};

const paragraphs = [
  "تأسَّسَ مَسْجِدُ عُثْمَانَ بْنِ عَفَّانَ رضي الله عنه عام 1993م، على يد فضيلة الشيخ (أحمد محسن الحكيم) حفظه الله تعالى، الذي كان له الفضل بعد الله تعالى في تأسيس هذا الصرح المبارك، كما سعى في توسعته فضيلة الشيخ الدكتور (محمد بكار زكريّا) رحمه الله تعالى، ليكون منارةً للعلم والإيمان، وبيتًا من بيوت الله تُقام فيه شعائر الإسلام، وتُعلَّم فيه أحكام الشريعة، ويُربَّى فيه الناشئة على كتاب الله وسنّة رسوله ﷺ.",
  "ويقوم على شؤون المسجد فضيلة الشيخ (أحمد محسن الحكيم)، والشيخ (محمد أحمد الحكيم)، سعيًا في خدمة بيت الله، ونشر العلم الشرعي، وتعليم الناس أمور دينهم.",
  "ويحتضن المسجد مجالس علمية، ودروسًا شرعية، ومحاضرات دعوية، تُسهم في نشر العلم النافع، وربط المسلمين بدينهم، وتعزيز معاني الإيمان والاستقامة في نفوسهم.",
  "ومن أبرز معالم رسالته مركزُ تحفيظ القرآن الكريم، الذي يضم عددًا كبيرًا من الطلاب، ويُعنى بتعليم كتاب الله تعالى حفظًا وتلاوةً وإتقانًا، وقد تخرّج منه عدد كبير من حفظة القرآن الكريم، ونال عدد منهم إجازات بالسند المتصل إلى رسول الله ﷺ، على يد الشيخ الحافظ المسند (أحمد محسن الحكيم) حفظه الله تعالى. كما يضم المركز حلقات قرآنية مخصصة للأطفال، تُعنى بتعليمهم القرآن الكريم، وتنشئتهم على محبته والتعلق به منذ الصغر.",
  "وإيمانًا من القائمين على المسجد بعظم الأمانة، فإن رسالته لا تقف عند ما تحقق من إنجازات، بل تمتد إلى رؤية مستقبلية ومشاريع طموحة يسعى المسجد إلى تحقيقها؛ لتوسيع ميادين التعليم والدعوة، وخدمة كتاب الله وسنة رسوله ﷺ، وبناء جيل متمسك بدينه، معتزّ بعقيدته، نافع لأمته ومجتمعه.",
  "وللمسجد حضور عبر منصات التواصل الاجتماعي، من خلال: (واتساب، وفيسبوك، وإنستغرام، وتيك توك، ويوتيوب)؛ لنشر الدروس والمحاضرات والمواد العلمية، والخطب المنبرية لإيصال رسالة المسجد إلى أكبر شريحة ممكنة من الناس.",
];

export default function AboutPage() {
  return (
    <main className="min-h-screen">
      <SiteHeader />
      <article className="mx-auto max-w-4xl px-5 pb-16 pt-12">
        <header className="text-center">
          <p className="mb-6 inline-flex rounded-full bg-[var(--tint)] px-4 py-2 text-xs font-bold text-[var(--emerald)] sm:text-sm">نبذة عن المسجد</p>
          <Image
            src={emblem}
            alt="شعار المسجد"
            sizes="224px"
            priority
            className="mx-auto h-auto w-44 rounded-3xl border border-[var(--line)] shadow-sm sm:w-56"
          />
          <h1 className="mt-8 text-2xl font-bold leading-[1.8] text-[var(--emerald-deep)] sm:text-4xl sm:leading-[1.7]">
            مَسْجِدُ عُثْمَانَ بْنِ عَفَّانَ <span className="whitespace-nowrap text-[0.7em] text-[var(--amber)]">رضي الله عنه</span>
          </h1>
          <p className="mt-2 text-sm font-medium text-[var(--muted)] sm:text-base">برقايل – عكّار – شمال لبنان</p>
        </header>

        <div className="mt-10 space-y-6 rounded-3xl border border-[var(--line)] bg-white p-6 text-base leading-9 shadow-sm sm:p-10 sm:text-lg sm:leading-10">
          {paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <p className="hero-pattern mt-8 rounded-3xl px-6 py-10 text-center text-lg font-bold leading-10 text-white sm:px-12 sm:text-2xl sm:leading-[1.9]">
          مَسْجِدٌ يجمعُ بين العبادة والعلم، ويغرسُ في القلوب محبّةَ القرآن، ويسعى لأن يكون منارةً للهداية والإصلاح.
        </p>
      </article>
      <SiteFooter />
    </main>
  );
}
