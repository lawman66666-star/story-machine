import type { Lang } from "./i18n";

// قصص حقيقية، راجعنا حقائقها على صفحات NASA وESO في ديسمبر 2026.
// الصور تُعرض من مواقعها الأصلية، والفيديوهات روابط إلى قنواتها الرسمية على يوتيوب.

type Both = Record<Lang, string>;

export type Chapter = { title: Both; text: Both; image: { src: string; alt: Both; credit: string } };
export type TrueStory = {
  id: string;
  title: Both;
  place: Both;
  hook: Both;
  videos: { id: string; title: string; channel: string }[];
  chapters: Chapter[];
  source: string;
};

const nasa = (id: string, size: "medium" | "orig" = "medium") =>
  `https://images-assets.nasa.gov/image/${id}/${id}~${size}.jpg`;
const eso = (id: string) => `https://cdn.eso.org/images/screen/${id}.jpg`;

export const trueStories: TrueStory[] = [
  {
    id: "moon",
    title: { ar: "أبولو 13", en: "Apollo 13" },
    place: { ar: "الطريق إلى القمر، 1970", en: "On the way to the Moon, 1970" },
    hook: {
      ar: "انفجار على بعد 320 ألف كيلومتر، وثلاثة رواد يريدون العودة.",
      en: "An explosion 200,000 miles out, and three men trying to get home.",
    },
    videos: [{ id: "WM8kjDF0IJU", title: "Apollo 13: Home Safe", channel: "NASA" }],
    source: "https://www.nasa.gov/missions/apollo/apollo-13-mission-details/",
    chapters: [
      {
        title: { ar: "الانطلاق", en: "Liftoff" },
        text: {
          ar: `في 11 أبريل 1970 انطلق الصاروخ ساتورن 5 من فلوريدا، وعلى متنه ثلاثة رواد: جيم لوفيل، وجاك سويغرت، وفريد هايز. كانت الخطة أن يهبط لوفيل وهايز على القمر.

سويغرت لم يكن في الطاقم الأصلي. دخل مكان كين ماتينغلي قبل الرحلة مباشرة، لأن ماتينغلي خالط مصابًا بالحصبة الألمانية ولم تكن لديه مناعة منها.

مر يومان هادئان. وفي مساء 13 أبريل أنهى الطاقم بثًا تلفزيونيًا وتمنوا للجميع ليلة سعيدة. وبعد تسع دقائق، اهتزت المركبة كلها.`,
          en: `On April 11, 1970, a Saturn V rocket left Florida with three men on board: Jim Lovell, Jack Swigert and Fred Haise. The plan was for Lovell and Haise to land on the Moon.

Swigert was not in the original crew. He replaced Ken Mattingly just before the flight, because Mattingly had been exposed to German measles and had no immunity.

Two quiet days passed. On the evening of April 13 the crew finished a TV broadcast and wished everyone good night. Nine minutes later, the whole ship shook.`,
        },
        image: {
          src: nasa("S70-34852"),
          alt: { ar: "إطلاق أبولو 13 من مركز كينيدي، 11 أبريل 1970", en: "Apollo 13 launches from Kennedy Space Center, April 11, 1970" },
          credit: "NASA",
        },
      },
      {
        title: { ar: "لدينا مشكلة", en: "We've had a problem" },
        text: {
          ar: `انفجر خزان أكسجين في وحدة الخدمة، والمركبة على بعد نحو 320 ألف كيلومتر من الأرض. بدأ الأكسجين يتسرب إلى الفضاء، ومعه الكهرباء والماء.

لم يعد الهبوط على القمر ممكنًا. صار السؤال الوحيد: كيف يعودون أحياء؟

كان الحل في المركبة القمرية «أكواريوس»، التي صُنعت لتحمل رائدين إلى سطح القمر. انتقل إليها الرواد الثلاثة وجعلوها قارب نجاة. كانت مصممة لتعمل 45 ساعة، والمطلوب منها أن تصمد 90.`,
          en: `An oxygen tank in the service module had exploded, about 200,000 miles (320,000 km) from Earth. Oxygen was leaking into space, and electricity and water were going with it.

Landing on the Moon was no longer possible. Only one question was left: how do they get home alive?

The answer was the lunar module, Aquarius, built to carry two men down to the Moon. All three moved in and used it as a lifeboat. It was designed to work for 45 hours. Now it had to last 90.`,
        },
        image: {
          src: nasa("S70-34902"),
          alt: { ar: "غرفة التحكم في هيوستن بعد عطل الأكسجين، 14 أبريل 1970", en: "Mission Control in Houston after the oxygen failure, April 14, 1970" },
          credit: "NASA",
        },
      },
      {
        title: { ar: "علبة مربعة وفتحة دائرية", en: "A square box and a round hole" },
        text: {
          ar: `ثم ظهر خطر جديد. ثلاثة أشخاص يتنفسون في مكان صُمم لاثنين، وثاني أكسيد الكربون يرتفع.

كانت لديهم علب تنقية إضافية، لكنها مربعة، وفتحات أكواريوس دائرية. بحث المهندسون على الأرض عن حل لا يستخدم إلا ما هو موجود في المركبة: أكياس بلاستيكية وورق مقوى وشريط لاصق. قرؤوا الخطوات للطاقم، فصنعوا الجهاز بأيديهم، ونجح.

ولتوفير الكهرباء أطفؤوا كل ما يمكن إطفاؤه. نزلت الحرارة إلى نحو 3 درجات مئوية، وتجمع الماء على الجدران، وصار النوم شبه مستحيل.`,
          en: `Then came a new danger. Three people were breathing in a space made for two, and carbon dioxide was rising.

They had spare air filters, but those were square, and the openings in Aquarius were round. Engineers on Earth looked for a fix using only what was on board: plastic bags, cardboard and tape. They read the steps to the crew, who built it by hand. It worked.

To save power, they switched off almost everything. The temperature fell to 38°F (about 3°C), water formed on the walls, and sleep was nearly impossible.`,
        },
        image: {
          src: nasa("AS13-59-8562"),
          alt: { ar: "المركبة القمرية «أكواريوس» التي أبقت الطاقم على قيد الحياة", en: "Aquarius, the lunar module that kept the crew alive" },
          credit: "NASA",
        },
      },
      {
        title: { ar: "العودة", en: "Home" },
        text: {
          ar: `دارت المركبة حول القمر، وشغّل الطاقم محرك أكواريوس ليضبط طريق العودة. وقبل الوصول انفصلوا عن وحدة الخدمة، فرأوا الضرر لأول مرة: جانب كامل منها اختفى.

في 17 أبريل 1970 نزلت الكبسولة بالمظلات في المحيط الهادئ قرب ساموا، والتقطتهم السفينة «إيو جيما». عاد الثلاثة سالمين.

لم تحقق الرحلة هدفها، ومع ذلك بقيت تُعرف باسم «الفشل الناجح».`,
          en: `The ship swung around the Moon, and the crew fired Aquarius's engine to set their path home. Near the end they let go of the service module and saw the damage for the first time: one whole side was gone.

On April 17, 1970, the capsule came down by parachute in the Pacific Ocean near Samoa, and the ship Iwo Jima picked them up. All three were safe.

The mission never reached its goal. Even so, it is remembered as a "successful failure".`,
        },
        image: {
          src: nasa("S70-35651"),
          alt: { ar: "رفع جاك سويغرت إلى المروحية بعد الهبوط في المحيط", en: "Jack Swigert is lifted to a helicopter after splashdown" },
          credit: "NASA",
        },
      },
    ],
  },
  {
    id: "mars",
    title: { ar: "أوبورتيونيتي", en: "Opportunity" },
    place: { ar: "المريخ، 2004 إلى 2018", en: "Mars, 2004 to 2018" },
    hook: {
      ar: "صُممت لتعيش 90 يومًا، فعاشت نحو 15 عامًا.",
      en: "Built to last 90 days. It lasted almost 15 years.",
    },
    videos: [{ id: "1Ll-VHYxWXU", title: "Opportunity: NASA Rover Completes Mars Mission", channel: "NASA Jet Propulsion Laboratory" }],
    source: "https://science.nasa.gov/mission/mer-opportunity/",
    chapters: [
      {
        title: { ar: "تسعون يومًا فقط", en: "Only ninety days" },
        text: {
          ar: `في يناير 2004 هبطت على المريخ مركبة بست عجلات اسمها «أوبورتيونيتي»، أي «الفرصة». نزلت في سهل واسع اسمه ميريدياني، بعد أسابيع من وصول توأمها «سبيريت» إلى جهة أخرى من الكوكب.

كانت تعمل بالطاقة الشمسية. وكانت خطة ناسا متواضعة: 90 يومًا مريخيًا من العمل، وكيلومتر واحد من السير.

مر اليوم التسعون، ولم تتوقف.`,
          en: `In January 2004 a six-wheeled rover named Opportunity landed on Mars. It came down on a wide plain called Meridiani, weeks after its twin, Spirit, reached another side of the planet.

It ran on sunlight. NASA's plan was modest: 90 Martian days of work, and about one kilometre of driving.

Day ninety came and went. The rover did not stop.`,
        },
        image: {
          src: nasa("PIA04928"),
          alt: { ar: "رسم تخيلي للمركبة على سطح المريخ", en: "Artist's concept of the rover on Mars" },
          credit: "NASA/JPL",
        },
      },
      {
        title: { ar: "أثر الماء", en: "Signs of water" },
        text: {
          ar: `قرب مكان الهبوط وجدت المركبة كرات صغيرة منتشرة على الأرض، أطلق عليها العلماء اسم «التوت الأزرق».

ووجدت أيضًا الهيماتيت، وهو معدن يتكون في الماء. كان ذلك دليلًا على أن هذا المكان الجاف البارد عرف الماء في زمن بعيد، وربما كانت ظروفه تسمح بالحياة.

لم تجد المركبة كائنات حية. لكنها غيّرت السؤال من «هل كان على المريخ ماء؟» إلى «كم بقي الماء هناك؟».`,
          en: `Near its landing site the rover found small round beads scattered over the ground. Scientists nicknamed them "blueberries".

It also found hematite, a mineral that forms in water. This was evidence that a dry, cold place had once been wet, long ago, and may have been able to support life.

The rover did not find living things. But it changed the question from "Was there water on Mars?" to "How long did the water stay?"`,
        },
        image: {
          src: nasa("PIA05273", "orig"),
          alt: { ar: "صورة قريبة لكرات «التوت الأزرق» في تربة المريخ", en: "Close-up of the \"blueberries\" in Martian soil" },
          credit: "NASA/JPL/Cornell/USGS",
        },
      },
      {
        title: { ar: "ماراثون على كوكب آخر", en: "A marathon on another planet" },
        text: {
          ar: `واصلت أوبورتيونيتي السير عامًا بعد عام، من فوهة إلى أخرى، حتى وصلت إلى حافة فوهة ضخمة اسمها إنديفور.

بلغ مجموع ما قطعته 45.16 كيلومترًا، أي أطول من سباق ماراثون كامل. لم تكن أي مركبة قبلها قد سارت هذه المسافة على عالم آخر.

وفي هذه الصورة ترى ظلها ممتدًا أمامها وهي تنظر إلى الفوهة. لم يكن هناك أحد ليصورها، فصورت ظلها.`,
          en: `Opportunity kept driving, year after year, from crater to crater, until it reached the rim of a huge one named Endeavour.

In total it covered 28.06 miles (45.16 km), longer than a full marathon. No rover before it had driven that far on another world.

In this picture its shadow stretches out as it looks across the crater. Nobody was there to take its photo, so it photographed its own shadow.`,
        },
        image: {
          src: nasa("PIA16923", "orig"),
          alt: { ar: "ظل المركبة أمام فوهة إنديفور", en: "The rover's shadow in front of Endeavour Crater" },
          credit: "NASA/JPL-Caltech",
        },
      },
      {
        title: { ar: "آخر صورة", en: "The last picture" },
        text: {
          ar: `في صيف 2018 غطت عاصفة غبار كوكب المريخ كله. حجب الغبار ضوء الشمس، ولم تعد الألواح الشمسية تشحن البطارية.

في 10 يونيو 2018 أرسلت أوبورتيونيتي آخر بياناتها: صورة معتمة ناقصة، لم يصل جزؤها الأخير. ثم صمتت.

حاول الفريق إيقاظها شهورًا، وأرسل أكثر من ألف أمر. لم يأتِ رد. وفي 13 فبراير 2019 أعلنت ناسا انتهاء المهمة، بعد نحو 15 عامًا من بدايتها.`,
          en: `In mid-2018 a dust storm covered the whole of Mars. Dust blocked the sunlight, and the solar panels could no longer charge the battery.

On June 10, 2018, Opportunity sent its last data: a dark, unfinished picture whose final part never arrived. Then it went silent.

The team tried for months to wake it and sent more than a thousand commands. No answer came. On February 13, 2019, NASA declared the mission complete, almost 15 years after it began.`,
        },
        image: {
          src: nasa("PIA22929", "orig"),
          alt: { ar: "آخر صورة أرسلتها المركبة، معتمة وغير مكتملة", en: "The rover's last image, dark and incomplete" },
          credit: "NASA/JPL-Caltech/Cornell/ASU",
        },
      },
    ],
  },
  {
    id: "voyager",
    title: { ar: "فوياجر 1", en: "Voyager 1" },
    place: { ar: "من المشتري إلى ما بين النجوم", en: "From Jupiter to the stars" },
    hook: {
      ar: "أبعد شيء صنعه الإنسان، وما زال يسافر حتى اليوم.",
      en: "The farthest thing humans have ever made, and it is still travelling.",
    },
    videos: [{ id: "6vguebyISNU", title: "Voyager - Humanity's Farthest Journey", channel: "NASA Video" }],
    source: "https://science.nasa.gov/mission/voyager/voyager-1/",
    chapters: [
      {
        title: { ar: "رسالة من ذهب", en: "A message in gold" },
        text: {
          ar: `انطلقت المركبة «فوياجر 1» في 5 سبتمبر 1977، بعد أيام من توأمها «فوياجر 2». كانت مهمتها زيارة المشتري وزحل.

وكان العلماء يعرفون أنها لن تعود أبدًا. لذلك ثبتوا عليها قرصًا مطليًا بالذهب، فيه أصوات من الأرض وموسيقى وصور، وتحيات بلغات كثيرة منها العربية.

إنه رسالة في زجاجة، ألقيت في أكبر محيط ممكن.`,
          en: `Voyager 1 launched on September 5, 1977, days after its twin, Voyager 2. Its job was to visit Jupiter and Saturn.

The scientists knew it would never come back. So they fixed a gold-plated record to its side, with sounds of Earth, music, pictures, and greetings in many languages, Arabic among them.

It is a message in a bottle, thrown into the largest ocean there is.`,
        },
        image: {
          src: nasa("PIA21741"),
          alt: { ar: "تجهيز القرص الذهبي لتركيبه على المركبة، 1977", en: "The Golden Record being prepared for the spacecraft, 1977" },
          credit: "NASA/JPL-Caltech",
        },
      },
      {
        title: { ar: "بركان في عالم آخر", en: "A volcano on another world" },
        text: {
          ar: `في 5 مارس 1979 مرت فوياجر 1 قرب المشتري، أكبر كواكب النظام الشمسي، وصورت غيومه الدوامة وأقماره.

بعد ثلاثة أيام التفتت إلى الخلف والتقطت صورة للقمر «آيو». كانت المهندسة ليندا مورابيتو تفحص الصورة، فلاحظت سحابة مقوسة عند حافة القمر لا تفسير لها.

كانت السحابة ثوران بركان. ولأول مرة يرى الإنسان بركانًا نشطًا خارج الأرض.`,
          en: `On March 5, 1979, Voyager 1 flew past Jupiter, the largest planet in the solar system, and photographed its swirling clouds and its moons.

Three days later it looked back and took a picture of the moon Io. An engineer, Linda Morabito, was studying the image when she noticed a curved cloud at the moon's edge that nothing could explain.

It was a volcano erupting. For the first time, people had seen an active volcano beyond Earth.`,
        },
        image: {
          src: nasa("PIA00235", "orig"),
          alt: { ar: "المشتري وقمره آيو كما صورتهما فوياجر 1، فبراير 1979", en: "Jupiter and its moon Io, taken by Voyager 1 in February 1979" },
          credit: "NASA/JPL",
        },
      },
      {
        title: { ar: "نقطة زرقاء باهتة", en: "A pale blue dot" },
        text: {
          ar: `في 14 فبراير 1990 كانت المركبة على بعد 6 مليارات كيلومتر من الشمس. وقبل إطفاء كاميراتها إلى الأبد، أدارتها ناسا نحو البيت.

في إحدى الصور ظهرت الأرض نقطة أصغر من أن تُرى بسهولة، معلقة في شعاع من الضوء. سُميت الصورة «النقطة الزرقاء الباهتة».

ابحث عنها في الصورة. كل إنسان سمعت عنه في حياتك عاش على تلك النقطة.`,
          en: `On February 14, 1990, the spacecraft was 3.7 billion miles (6 billion km) from the Sun. Before switching off its cameras for good, NASA turned it to face home.

In one of the pictures, Earth was a point almost too small to notice, hanging in a ray of light. The image became known as the Pale Blue Dot.

Look for it in the picture. Every person you have ever heard of lived on that dot.`,
        },
        image: {
          src: nasa("PIA23645"),
          alt: { ar: "الأرض نقطة مضيئة صغيرة داخل شعاع الضوء", en: "Earth as a tiny bright point inside a ray of light" },
          credit: "NASA/JPL-Caltech",
        },
      },
      {
        title: { ar: "يوم ضوئي كامل", en: "One full light-day" },
        text: {
          ar: `في أغسطس 2012 خرجت فوياجر 1 إلى الفضاء بين النجوم، وهي أول مركبة تصل إليه.

وفي نوفمبر 2023 بدأت ترسل بيانات لا معنى لها. اكتشف المهندسون أن شريحة ذاكرة واحدة تعطلت، فنقلوا برنامجها إلى أماكن أخرى في الذاكرة، من مسافة تزيد على 24 مليار كيلومتر. وفي 20 أبريل 2024 عادت تتكلم.

وفي 18 نوفمبر 2026 أصبحت على بعد يوم ضوئي كامل من الأرض. إذا ناديناها اليوم، وصلها صوتنا غدًا.`,
          en: `In August 2012, Voyager 1 entered the space between the stars, the first spacecraft ever to do so.

In November 2023 it began sending data that made no sense. Engineers found that a single memory chip had failed, so they moved its code to other parts of the memory, from more than 15 billion miles (24 billion km) away. On April 20, 2024, it spoke clearly again.

On November 18, 2026, it reached one full light-day from Earth. If we call it today, it hears us tomorrow.`,
        },
        image: {
          src: nasa("PIA17462"),
          alt: { ar: "رسم تخيلي لفوياجر 1 في الفضاء بين النجوم", en: "Artist's concept of Voyager 1 in interstellar space" },
          credit: "NASA/JPL-Caltech",
        },
      },
    ],
  },
  {
    id: "saturn",
    title: { ar: "كاسيني", en: "Cassini" },
    place: { ar: "زحل، 2004 إلى 2017", en: "Saturn, 2004 to 2017" },
    hook: {
      ar: "عاشت بين الحلقات 13 عامًا، ثم ضحّت بها ناسا لتحمي قمرين.",
      en: "Thirteen years among the rings, then sacrificed to protect two moons.",
    },
    videos: [
      { id: "xrGAQCq9BMU", title: "NASA at Saturn: Cassini's Grand Finale", channel: "NASA Jet Propulsion Laboratory" },
      { id: "sy9gGZs0VPs", title: "Final Moments in Cassini Mission Control", channel: "NASA Jet Propulsion Laboratory" },
    ],
    source: "https://science.nasa.gov/mission/cassini/",
    chapters: [
      {
        title: { ar: "سبع سنوات من السفر", en: "Seven years of travel" },
        text: {
          ar: `انطلقت «كاسيني» في 15 أكتوبر 1997، ووصلت إلى زحل في صيف 2004 بعد رحلة استمرت نحو سبع سنوات. لم تكن زيارة عابرة، بل جاءت لتدور حول الكوكب وتبقى.

وفي يوليو 2013 دخلت في ظل زحل، فحجب الكوكب ضوء الشمس وأضاءت الحلقات من الخلف. التقطت كاسيني هذه الصورة، وفيها الأرض نقطة بعيدة.

سُميت الصورة «يوم ابتسمت الأرض»، لأن الناس كانوا يعرفون أن كاميرا تصورهم من زحل.`,
          en: `Cassini launched on October 15, 1997, and reached Saturn in mid-2004 after a trip of almost seven years. It was not just passing by. It had come to orbit the planet and stay.

In July 2013 it slipped into Saturn's shadow. The planet blocked the Sun, and the rings lit up from behind. Cassini took this picture, with Earth as a distant point.

It was named "The Day the Earth Smiled", because people knew a camera at Saturn was taking their photo.`,
        },
        image: {
          src: nasa("PIA17172"),
          alt: { ar: "زحل وحلقاته مضاءة من الخلف، 19 يوليو 2013", en: "Saturn and its rings lit from behind, July 19, 2013" },
          credit: "NASA/JPL-Caltech/SSI",
        },
      },
      {
        title: { ar: "الهبوط على تيتان", en: "Landing on Titan" },
        text: {
          ar: `حملت كاسيني معها مسبارًا أوروبيًا صغيرًا اسمه «هويغنز»، وجهته تيتان، أكبر أقمار زحل. قمر تخفيه غيوم برتقالية كثيفة، ولم يكن أحد يعرف شكل سطحه.

في 14 يناير 2005 نزل المسبار بالمظلات ساعتين ونصفًا تقريبًا. وعندما لمس الأرض، بقي يعمل 72 دقيقة أخرى.

أرسل صورة لسهل برتقالي عليه حجارة مستديرة. كانت أول صورة من سطح عالم في النظام الشمسي الخارجي.`,
          en: `Cassini carried a small European probe named Huygens. Its target was Titan, Saturn's largest moon, hidden under thick orange haze. Nobody knew what its surface looked like.

On January 14, 2005, the probe drifted down by parachute for almost two and a half hours. After it touched the ground, it kept working for another 72 minutes.

It sent a picture of an orange plain covered with rounded stones: the first image from the surface of a world in the outer solar system.`,
        },
        image: {
          src: nasa("PIA07232", "orig"),
          alt: { ar: "سطح تيتان كما صوره المسبار هويغنز، 14 يناير 2005", en: "The surface of Titan seen by the Huygens probe, January 14, 2005" },
          credit: "NASA/JPL/ESA/University of Arizona",
        },
      },
      {
        title: { ar: "نوافير من الجليد", en: "Fountains of ice" },
        text: {
          ar: `إنسيلادوس قمر أبيض صغير من أقمار زحل. كان يبدو كرة جليد ميتة.

في عام 2005 صورته كاسيني والشمس خلفه، فظهرت نوافير ترتفع من قطبه الجنوبي وترش الجليد في الفضاء.

ثم كشفت القياسات ما هو أغرب: تحت الجليد محيط من الماء يلف القمر كله، وفيه دلائل على نشاط حراري في القاع. صار هذا القمر الصغير من أهم الأماكن التي قد نبحث فيها عن حياة.`,
          en: `Enceladus is a small white moon of Saturn. It looked like a dead ball of ice.

In 2005 Cassini photographed it with the Sun behind it, and fountains appeared, rising from its south pole and spraying ice into space.

Measurements then revealed something stranger: under the ice lies an ocean of water around the whole moon, with signs of hot activity at its floor. This little moon became one of the most important places to look for life.`,
        },
        image: {
          src: nasa("PIA07758", "orig"),
          alt: { ar: "نوافير الجليد عند القطب الجنوبي لإنسيلادوس، 2005", en: "Ice fountains at the south pole of Enceladus, 2005" },
          credit: "NASA/JPL/Space Science Institute",
        },
      },
      {
        title: { ar: "الغوص الأخير", en: "The last dive" },
        text: {
          ar: `في 2017 كاد وقود كاسيني ينتهي. ولو تُركت، لربما اصطدمت يومًا بتيتان أو إنسيلادوس، ونقلت إليهما شيئًا من الأرض يفسد البحث عن الحياة هناك.

فاختار الفريق لها نهاية تليق بها: 22 دورة في الفراغ بين زحل وحلقاته، حيث لم تدخل مركبة من قبل.

وفي 15 سبتمبر 2017 غاصت في غلاف زحل الجوي وهي ترسل البيانات حتى اللحظات الأخيرة، ثم احترقت كالشهاب وصارت جزءًا من الكوكب الذي درسته.`,
          en: `By 2017 Cassini was almost out of fuel. If it were left alone, it might one day hit Titan or Enceladus and carry something from Earth that would spoil the search for life there.

So the team chose a fitting end: 22 orbits through the gap between Saturn and its rings, where no spacecraft had ever been.

On September 15, 2017, it dived into Saturn's atmosphere, sending data until the last moments. Then it burned up like a meteor and became part of the planet it had studied.`,
        },
        image: {
          src: nasa("PIA21439", "orig"),
          alt: { ar: "رسم لكاسيني قبل الغوص بين زحل وحلقاته", en: "Illustration of Cassini about to dive between Saturn and its rings" },
          credit: "NASA/JPL-Caltech",
        },
      },
    ],
  },
  {
    id: "blackhole",
    title: { ar: "أول صورة لثقب أسود", en: "The first picture of a black hole" },
    place: { ar: "المجرة M87، عام 2019", en: "Galaxy M87, 2019" },
    hook: {
      ar: "كيف تصور شيئًا لا يخرج منه ضوء؟ تحتاج إلى تلسكوب بحجم الأرض.",
      en: "How do you photograph something that lets no light out? With a telescope the size of Earth.",
    },
    videos: [{ id: "0RxitCeuokI", title: "The first image of a black hole: A three minute guide", channel: "nature video" }],
    source: "https://www.eso.org/public/news/eso1907/",
    chapters: [
      {
        title: { ar: "وحش في قلب مجرة", en: "A monster in a galaxy's heart" },
        text: {
          ar: `على بعد 55 مليون سنة ضوئية منا مجرة ضخمة اسمها M87. وفي مركزها ثقب أسود كتلته أكبر من كتلة شمسنا 6.5 مليار مرة.

جاذبية الثقب الأسود قوية إلى درجة أن الضوء نفسه لا يهرب منه. لذلك لم يره أحد مباشرة قط. عرف العلماء بوجوده من أثره على ما حوله.

لكن الغاز الساخن الذي يدور حوله يضيء. فلو اقتربنا بالنظر بما يكفي، لرأينا ظلًا أسود وسط حلقة من نور.`,
          en: `A giant galaxy named M87 lies 55 million light-years away. At its centre is a black hole with 6.5 billion times the mass of our Sun.

A black hole's gravity is so strong that even light cannot escape. So nobody had ever seen one directly. Scientists knew they existed from their effect on everything around them.

But the hot gas circling a black hole does glow. If we could look closely enough, we would see a dark shadow inside a ring of light.`,
        },
        image: {
          src: eso("eso1907b"),
          alt: { ar: "المجرة M87 كما صورها التلسكوب الكبير جدًا في تشيلي", en: "Galaxy M87 seen by the Very Large Telescope in Chile" },
          credit: "ESO",
        },
      },
      {
        title: { ar: "تلسكوب بحجم الأرض", en: "A telescope the size of Earth" },
        text: {
          ar: `من هنا يبدو الثقب الأسود صغيرًا جدًا. ولرؤيته نحتاج إلى تلسكوب بحجم كوكبنا، ولا يمكن لأحد أن يبنيه.

فجاءت الفكرة: نربط ثمانية تلسكوبات راديوية موزعة على العالم، من جبال تشيلي إلى القطب الجنوبي، لتعمل معًا كأنها عين واحدة. سموا المشروع «تلسكوب أفق الحدث».

كان على الجميع أن ينظروا إلى النقطة نفسها في الوقت نفسه، بمساعدة ساعات ذرية دقيقة جدًا.`,
          en: `From here, the black hole looks incredibly small. Seeing it would take a telescope as big as our planet, and nobody can build that.

So came the idea: link eight radio telescopes around the world, from the mountains of Chile to the South Pole, and make them work together as one eye. They called it the Event Horizon Telescope.

Everyone had to look at the same point at the same time, with the help of extremely precise atomic clocks.`,
        },
        image: {
          src: eso("eso1907p"),
          alt: { ar: "مواقع تلسكوبات شبكة أفق الحدث حول العالم", en: "Event Horizon Telescope sites around the world" },
          credit: "NRAO",
        },
      },
      {
        title: { ar: "بيانات تسافر بالطائرة", en: "Data that travelled by plane" },
        text: {
          ar: `في 2017 وجهت التلسكوبات كلها نحو M87. سجل كل واحد منها نحو 350 تيرابايت في اليوم، أي ما يملأ مئات الحواسيب المنزلية.

حُفظت البيانات على أقراص صلبة مملوءة بالهيليوم، ثم نُقلت بالطائرات إلى مركزين في ألمانيا والولايات المتحدة.

بعدها بدأ العمل الأصعب: جمع البيانات ومقارنتها وتحويلها إلى صورة، والتأكد من أن ما يظهر حقيقي وليس ما يتمنى العلماء رؤيته.`,
          en: `In 2017 all the telescopes turned towards M87. Each one recorded about 350 terabytes a day, enough to fill hundreds of home computers.

The data was stored on hard drives filled with helium, then flown to two centres, one in Germany and one in the United States.

Then the harder work began: combining the data, comparing it, turning it into a picture, and making sure the result was real and not just what the scientists hoped to see.`,
        },
        image: {
          src: eso("eso1312a"),
          alt: { ar: "هوائيات مرصد ألما في صحراء تشيلي، أحد التلسكوبات المشاركة", en: "The ALMA antennas in the Chilean desert, one of the telescopes that took part" },
          credit: "Clem & Adri Bacri-Normier (wingsforscience.com)/ESO",
        },
      },
      {
        title: { ar: "حلقة من نار", en: "A ring of fire" },
        text: {
          ar: `في 10 أبريل 2019 عقد العلماء مؤتمرات صحفية في عدة مدن في الوقت نفسه، وعرضوا الصورة.

حلقة برتقالية مضيئة، وفي وسطها ظلام. هذا الظلام هو ظل الثقب الأسود، أقرب ما يمكن أن نراه من شيء لا يُرى.

تبدو الصورة ضبابية. لكن خلفها عمل أكثر من 200 باحث، وضوء خرج من هناك قبل 55 مليون سنة، ووصل إلينا في الوقت الذي تعلمنا فيه كيف نلتقطه.`,
          en: `On April 10, 2019, scientists held press conferences in several cities at the same moment and showed the picture.

A glowing orange ring, with darkness in the middle. That darkness is the black hole's shadow, the closest we can come to seeing something that cannot be seen.

It looks blurry. But behind it are more than 200 researchers, and light that left 55 million years ago and reached us just as we had learned how to catch it.`,
        },
        image: {
          src: eso("eso1907a"),
          alt: { ar: "أول صورة لثقب أسود: حلقة مضيئة حول ظل مظلم", en: "The first image of a black hole: a bright ring around a dark shadow" },
          credit: "EHT Collaboration",
        },
      },
    ],
  },
];

export const findTrueStory = (id: string) => trueStories.find((s) => s.id === id);
