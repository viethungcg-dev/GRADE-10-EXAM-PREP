import {
  CognitiveLevel,
  ExerciseTypeId,
  GeneratedQuizBundle,
  LessonData,
  QuestionItem,
  ReadingPassage,
} from '../types/app';
import {
  EXERCISE_TYPE_SPECS,
  findKnowledgeItemById,
  TEXTBOOK_TOPICS,
} from './curriculumDb';
import { validateQuizBundle } from '../utils/scoringAnalytics';

export function buildSampleLesson(topicItemId: string): LessonData {
  const found = findKnowledgeItemById(topicItemId);
  const titleEn = found?.item.nameEn ?? 'First conditional sentences';
  const titleVi = found?.item.nameVi ?? 'Câu điều kiện loại 1';
  const focus = found?.item.pedagogicalFocus ?? 'grammar';
  const summaryVi =
    found?.item.summaryVi ??
    'Cấu trúc diễn tả điều kiện có thể xảy ra ở hiện tại hoặc tương lai.';

  if (focus === 'phonetics') {
    return {
      topicItemId,
      titleEn,
      titleVi,
      pedagogicalFocus: 'phonetics',
      cefrEstimate: found?.item.cefrRange || 'A2',
      step1LeadIn: {
        situationVi: `Trong đề thi vào 10, Phần I luôn có 2 câu nhận biết phát âm thuộc mạch Language. Khi học "${titleVi}", học sinh cần nghe và nhìn mặt chữ để tránh bẫy chính tả tiếng Anh.`,
        exampleEn: 'Compare: "watched" /wɒtʃt/ vs "played" /pleɪd/ vs "wanted" /ˈwɒntɪd/.',
        guidingQuestionsVi: [
          'Tại sao cùng một chữ cái hoặc hậu tố lại có cách phát âm khác nhau?',
          'Âm cuối của từ gốc quyết định cách đọc hậu tố như thế nào?',
        ],
      },
      step2Discovery: {
        exampleAnalysisVi: `Quan sát nhóm từ chuẩn SGK Global Success 8–9 liên quan đến "${titleVi}": ${summaryVi}`,
        structureComparisonVi:
          'Không dựa vào mặt chữ cái viết ra, mà phải đọc âm cuối (âm vô thanh, âm hữu thanh hoặc nguyên âm gốc) bằng phiên âm IPA.',
        interactiveQuestion: {
          promptVi:
            'Trong nhóm 4 từ sau, quy tắc nào giúp xác định nhanh cách phát âm chuẩn?',
          exampleEn: 'stopped — looked — washed — needed',
          options: [
            'Dựa vào độ dài của từ',
            'Xét âm cuối của động từ nguyên thể trước khi thêm hậu tố',
            'Đếm số nguyên âm có trong từ',
            'Luôn đọc giống nhau với mọi động từ',
          ],
          correctIndex: 1,
          feedbackVi:
            'Chính xác! Trong tiếng Anh, âm cuối (hữu thanh / vô thanh / âm xuýt hoặc /t/, /d/) quyết định cách đọc hậu tố.',
        },
        ruleConclusionVi: `Ghi nhớ cốt lõi cho ${titleVi}: luôn quy đổi về âm IPA thay vì đoán theo mặt chữ viết.`,
      },
      step3KnowledgeConstruction: {
        conceptVi: `${titleVi} (${titleEn}): ${summaryVi}`,
        functionVi:
          'Giúp học sinh phát âm chuẩn từ vựng Global Success 8–9 và ăn trọn 0,5 điểm Phần I trong đề thi.',
        formulasOrPatterns: [
          {
            title: 'Nhóm quy tắc 1 (Âm vô thanh / Âm ngắn)',
            pattern: '/p, k, f, θ, s, ʃ, tʃ/ -> thường đi với âm vô thanh tương ứng',
            noteVi: 'Khi phát âm không làm rung dây thanh quản.',
          },
          {
            title: 'Nhóm quy tắc 2 (Âm hữu thanh / Nguyên âm đôi)',
            pattern: 'Nguyên âm + /b, d, g, v, ð, z, m, n, ŋ, l, r/ -> âm hữu thanh',
            noteVi: 'Dây thanh quản rung khi đặt tay lên cổ họng.',
          },
        ],
        usagesVi: [
          'Đọc thầm từng từ theo âm chuẩn Anh – Anh (Oxford/Cambridge) trong SGK.',
          'Khoanh vùng từ ngoại lệ hay xuất hiện trong đề thi (ví dụ: naked, aged, learned hoặc hour, honest).',
        ],
        signalWordsOrMarkers: ['IPA /s/, /z/, /ɪz/', 'IPA /t/, /d/, /ɪd/', 'Âm câm kn-, wr-, -mb'],
        examples: [
          { en: 'books /bʊks/ — pens /penz/ — boxes /ˈbɒksɪz/', vi: 'Phân nhóm đuôi -s/-es theo âm cuối.', highlightNote: 'Chú ý âm xuýt' },
          { en: 'artisan /ˌɑːtɪˈzæn/ — handicraft /ˈhændikrɑːft/', vi: 'Từ vựng Unit 1 lớp 9 phân biệt nguyên âm /ɑː/ và /æ/.', highlightNote: 'Global Success 9' },
        ],
        specialCasesOrExceptionsVi: [
          'Chữ "th" có 2 cách đọc: vô thanh /θ/ (thing, think) và hữu thanh /ð/ (they, weather).',
          'Một số từ viết giống nhưng âm khác: cough /kɒf/ vs though /ðəʊ/.',
        ],
        domainSpecificNotesVi:
          'Mẹo IPA: Đặt ngón tay lên cổ họng để kiểm tra độ rung dây thanh quản khi phân biệt cặp phụ âm vô thanh – hữu thanh.',
      },
      step4KeyTakeaways: {
        summaryBulletsVi: [
          'Luôn nhìn vào phần gạch chân và quy về ký hiệu phiên âm IPA.',
          'Không phán đoán thuần túy theo chữ cái (spelling).',
          'Ôn kỹ danh sách từ vựng Global Success 8 và 9.',
        ],
        summaryTable: [
          { label: 'Bước 1', detail: 'Đọc 2 từ chắc chắn nhất trước', example: 'worked /t/, lived /d/' },
          { label: 'Bước 2', detail: 'So sánh từ thứ 3 với cặp đã biết', example: 'watched /t/ -> loại' },
          { label: 'Bước 3', detail: 'Chốt từ khác biệt ở âm gạch chân', example: 'needed /ɪd/ -> đáp án' },
        ],
        memoryAnchorVi: 'Âm chuẩn nhờ thanh quản, đừng nhìn mặt chữ đoán bừa.',
      },
      step5ExamTips: {
        commonMistakesVi: [
          'Nhầm lẫn chữ cái "e" câm ở cuối từ (ví dụ: hope kết thúc bằng âm /p/, không phải âm /e/).',
          'Quên các từ ngoại lệ như "honest", "hour" (âm /h/ câm) hay "houses" (/ˈhaʊzɪz/).',
        ],
        distractorAnalysisVi: [
          'Đề thường cài 3 từ quen thuộc cùng quy tắc và 1 từ có chữ viết giống nhưng phát âm khác.',
        ],
        solvingStepsVi: [
          'Đọc thầm cả 4 phương án A, B, C, D.',
          'Ghi nhanh ký hiệu IPA của phần gạch chân bên cạnh mỗi từ.',
          'Chọn phương án có ký hiệu IPA khác 3 từ còn lại.',
        ],
        confusableStructuresVi: [
          { pair: '/tʃ/ (ch) vs /k/ (ch)', distinctionVi: 'chicken /tʃ/, school /k/, machine /ʃ/.' },
          { pair: '/s/ vs /z/ với s cuối', distinctionVi: 'cats /s/, dogs /z/, watches /ɪz/.' },
        ],
      },
    };
  }

  if (focus === 'communication') {
    return {
      topicItemId,
      titleEn,
      titleVi,
      pedagogicalFocus: 'communication',
      cefrEstimate: found?.item.cefrRange || 'A2–B1',
      step1LeadIn: {
        situationVi: `Chức năng "${titleVi}" thường xuất hiện trong Phần II – Giao tiếp (Q15–16) dưới dạng sắp xếp 3–4 lượt lời thành hội thoại tự nhiên.`,
        exampleEn: found?.item.summaryVi || 'Would you like to join our clean-up campaign? — Yes, I’d love to!',
        guidingQuestionsVi: [
          'Trong hội thoại thực tế, lượt mở đầu thường đóng vai trò gì (hỏi, mời, báo tin hay nhờ vả)?',
          'Làm sao biết câu nào đứng cuối để khép lại cuộc trò chuyện lịch sự?',
        ],
      },
      step2Discovery: {
        exampleAnalysisVi: 'Xét trình tự 3 lượt lời: Người A mở lời đúng ngữ cảnh -> Người B phản hồi trực tiếp -> Người A tiếp nối hoặc cảm ơn.',
        structureComparisonVi: 'Khác với ngữ pháp câu đơn, câu giao tiếp phải khớp cả mục đích nói (speech act), đại từ thay thế và mức độ lịch sự.',
        interactiveQuestion: {
          promptVi: 'Trình tự nào tạo thành đoạn hội thoại tự nhiên nhất?',
          exampleEn: 'a. Thanks! I’ll try my best.  |  b. Good luck with your English test tomorrow!  |  c. You’re going to do great.',
          options: ['a - b - c', 'b - a - c', 'c - a - b', 'b - c - a'],
          correctIndex: 1,
          feedbackVi: 'Đúng! Lời chúc (b) luôn đi trước, người nghe cảm ơn và hứa cố gắng (a), rồi người chúc động viên thêm (c).',
        },
        ruleConclusionVi: 'Khi sắp xếp hội thoại, tìm câu khởi xướng (câu hỏi / lời mời / lời chúc / lời báo tin) trước tiên.',
      },
      step3KnowledgeConstruction: {
        conceptVi: `${titleVi} (${titleEn}): ${summaryVi}`,
        functionVi: 'Thực hiện giao tiếp tiếng Anh tự nhiên, đúng thái độ và văn hóa ứng xử học đường.',
        formulasOrPatterns: [
          { title: 'Lượt 1 – Khởi xướng', pattern: 'Câu hỏi / Lời mời / Lời đề nghị / Thông báo', noteVi: 'Thường chứa đại từ hoặc danh từ cụ thể lần đầu xuất hiện.' },
          { title: 'Lượt 2 – Phản hồi', pattern: 'Đồng ý / Từ chối khéo / Cảm ơn / Hỏi lại', noteVi: 'Trả lời đúng trọng tâm của lượt 1.' },
          { title: 'Lượt 3–4 – Duy trì & Kết thúc', pattern: 'Xác nhận / Chúc tốt đẹp / Chào kết', noteVi: 'Thể hiện sự lịch sự và khép lại mạch thoại.' },
        ],
        usagesVi: [
          'Nhận diện cặp kề (adjacency pairs): Lời mời – Nhận lời; Xin lỗi – Đáp lại; Xin phép – Đồng ý/Từ chối.',
          'Chú ý đại từ quy chiếu (it, that, there) để biết câu nào phải đứng sau danh từ gốc.',
        ],
        signalWordsOrMarkers: ['Thanks / Thank you', 'Sure / Certainly', 'Actually / Sorry', 'How about...?'],
        examples: [
          { en: 'A: Would you mind showing me the way to the pottery village? — B: Not at all. Follow me.', vi: 'Cấu trúc xin giúp đỡ lịch sự với Do/Would you mind + V-ing.', highlightNote: 'Đáp "Not at all" = sẵn lòng' },
        ],
        specialCasesOrExceptionsVi: [
          'Với câu hỏi "Do you mind...?" hoặc "Would you mind...?", đồng ý giúp phải trả lời "Not at all" hoặc "No, of course not" (tránh trả lời "Yes" gây hiểu nhầm).',
        ],
        domainSpecificNotesVi: 'Mức độ lịch sự: "Can you..." thân mật (bạn bè); "Could you..." / "Would you mind..." trang trọng với thầy cô hoặc người lạ.',
      },
      step4KeyTakeaways: {
        summaryBulletsVi: [
          'Tìm câu mở đầu (thường là câu không chứa từ nối hồi đáp như "Thanks", "Yes, I agree").',
          'Ghép các cặp Hỏi – Đáp chặt chẽ về mặt ngữ nghĩa.',
          'Kiểm tra lại toàn bộ mạch hội thoại sau khi chọn thứ tự.',
        ],
        summaryTable: [
          { label: 'Dấu hiệu mở đầu', detail: 'Lời chào, câu hỏi mới, thông báo mới', example: 'Hi Mai, guess what?' },
          { label: 'Dấu hiệu ở giữa', detail: 'Đáp lại trực tiếp, nêu lý do, hỏi thêm', example: 'Really? Tell me more.' },
          { label: 'Dấu hiệu kết thúc', detail: 'Cảm ơn, đồng thuận, hẹn gặp lại', example: 'Great, see you then!' },
        ],
        memoryAnchorVi: 'Tìm câu mở — Bắt cặp đáp — Soát đại từ quy chiếu.',
      },
      step5ExamTips: {
        commonMistakesVi: [
          'Chọn câu bắt đầu bằng "That sounds great!" hoặc "You’re welcome." đứng ở vị trí đầu tiên.',
          'Đọc lướt không kiểm tra sự thay đổi tên nhân vật ở từng lượt.',
        ],
        distractorAnalysisVi: [
          'Phương án nhiễu thường đảo 2 lượt giữa hoặc đặt lời cảm ơn trước lời đề nghị.',
        ],
        solvingStepsVi: [
          'Loại ngay các phương án bắt đầu bằng câu trả lời ngắn (Yes/No/Thanks/That’s okay).',
          'So sánh cặp câu ở 2 phương án còn lại để chọn mạch tự nhiên nhất.',
        ],
        confusableStructuresVi: [
          { pair: 'Offering help vs Seeking help', distinctionVi: 'Would you like me to... (mình giúp bạn) khác Could you... (bạn giúp mình).' },
        ],
      },
    };
  }

  if (focus === 'vocabulary') {
    return {
      topicItemId,
      titleEn,
      titleVi,
      pedagogicalFocus: 'vocabulary',
      cefrEstimate: found?.item.cefrRange || 'A2–B1',
      step1LeadIn: {
        situationVi: `Chuyên đề "${titleVi}" chiếm tỷ trọng lớn trong cả Phần III (Từ vựng + Ngữ pháp), Phần IV (Thông báo) và Phần V (Đoạn văn).`,
        exampleEn: 'Local artisans try to pass down traditional pottery skills to younger generations.',
        guidingQuestionsVi: [
          'Nếu chỉ dịch nghĩa từng từ rời rạc, học sinh dễ mắc bẫy gì khi gặp cụm động từ hoặc kết hợp từ?',
          'Ngữ cảnh câu trước và sau chỗ trống giúp loại trừ phương án sai ra sao?',
        ],
      },
      step2Discovery: {
        exampleAnalysisVi: `${summaryVi} Quan sát câu ví dụ từ Unit 1 Global Success 9: "pass down" mang nghĩa truyền lại cho thế hệ sau.`,
        structureComparisonVi: 'Từ vựng thi vào 10 kiểm tra khả năng kết hợp tự nhiên (collocation/preposition) và nhận diện từ loại hơn là học vẹt nghĩa đơn lẻ.',
        interactiveQuestion: {
          promptVi: 'Điền từ thích hợp nhất: "To save time, we should ______ plastic waste and reuse cloth bags."',
          exampleEn: 'A. cut down on   B. come down with   C. run out of   D. get on with',
          options: ['cut down on', 'come down with', 'run out of', 'get on with'],
          correctIndex: 0,
          feedbackVi: 'Chính xác! "cut down on" nghĩa là cắt giảm; "come down with" là mắc bệnh; "run out of" là cạn kiệt; "get on with" là hòa thuận.',
        },
        ruleConclusionVi: 'Luôn gắn từ vựng với cụm đi kèm (giới từ, danh từ kết hợp) và sắc thái nghĩa trong câu.',
      },
      step3KnowledgeConstruction: {
        conceptVi: `${titleVi} (${titleEn}): ${summaryVi}`,
        functionVi: 'Mở rộng vốn từ chuẩn Global Success 8–9 và xử lý nhanh 7 câu từ vựng Phần III cùng các câu điền từ Phần IV–V.',
        formulasOrPatterns: [
          { title: 'Xác định từ loại (Word form)', pattern: 'Mạo từ / Tính từ sở hữu + (Trạng từ) + Tính từ + Danh từ', noteVi: 'Nhìn trước và sau chỗ trống để chốt N / V / Adj / Adv.' },
          { title: 'Kết hợp từ & Giới từ', pattern: 'Động từ / Tính từ + Giới từ cố định', noteVi: 'Ví dụ: give priority to, be famous for, participate in.' },
        ],
        usagesVi: [
          'Đọc cả câu để hiểu logic nguyên nhân – kết quả hoặc tương phản trước khi chọn nghĩa.',
          'Gạch chân các từ khóa đi liền chỗ trống (collocate) như make/do/take/have.',
        ],
        signalWordsOrMarkers: ['Hậu tố danh từ: -tion, -ment, -ity, -ness', 'Hậu tố tính từ: -ful, -less, -ive, -able', 'Hậu tố trạng từ: -ly'],
        examples: [
          { en: 'Local communities play an important role in preserving cultural heritage.', vi: 'Cộng đồng địa phương đóng vai trò quan trọng trong việc bảo tồn di sản văn hóa.', highlightNote: 'play a role in + V-ing' },
          { en: 'The craft village is crowded with tourists at weekends.', vi: 'Làng nghề đông đúc khách du lịch vào cuối tuần.', highlightNote: 'crowded with' },
        ],
        specialCasesOrExceptionsVi: [
          'Tránh nhầm tính từ đuôi -ly (friendly, lovely, lonely, daily) với trạng từ.',
          'Phân biệt cặp từ dễ nhầm: invent vs discover; historic vs historical; economic vs economical.',
        ],
        domainSpecificNotesVi: 'Mẹo học từ: Gom từ theo chủ đề Unit 1–12 Global Success 9 kèm 1 collocation mẫu cho mỗi từ.',
      },
      step4KeyTakeaways: {
        summaryBulletsVi: [
          'Bước 1: Xác định từ loại cần điền (khi gặp câu Word form).',
          'Bước 2: Kiểm tra cụm cố định / giới từ đi kèm.',
          'Bước 3: Dịch nghĩa cả câu để xác nhận logic tự nhiên.',
        ],
        summaryTable: [
          { label: 'Danh từ (N)', detail: 'Sau a/an/the, tính từ, sở hữu cách, giới từ', example: 'preservation, artisan' },
          { label: 'Tính từ (Adj)', detail: 'Trước N, sau be/become/seem/look/feel', example: 'magnificent, liveable' },
          { label: 'Trạng từ (Adv)', detail: 'Bổ nghĩa động từ, tính từ hoặc cả câu', example: 'successfully, fluently' },
        ],
        memoryAnchorVi: 'Nhìn trước ngó sau đoán từ loại — Bắt cặp giới từ — Dịch lại toàn câu.',
      },
      step5ExamTips: {
        commonMistakesVi: [
          'Chọn nghĩa tiếng Việt na ná nhưng sai kết hợp từ (ví dụ dùng "do a mistake" thay vì "make a mistake").',
          'Nhầm giới từ sau tính từ hoặc động từ quen thuộc.',
        ],
        distractorAnalysisVi: [
          'Đề thường đưa 4 từ cùng trường nghĩa (ví dụ các phrasal verb bắt đầu bằng "get" hoặc "look") để thử khả năng phân biệt tiểu từ.',
        ],
        solvingStepsVi: [
          'Khoanh vùng vị trí ngữ pháp của chỗ trống.',
          'Loại bỏ các đáp án sai từ loại hoặc sai giới từ đi kèm.',
          'Kiểm tra lại ngữ nghĩa hoàn chỉnh.',
        ],
        confusableStructuresVi: [
          { pair: 'give up vs put off', distinctionVi: 'give up = từ bỏ hẳn; put off = trì hoãn.' },
          { pair: 'look up vs look after', distinctionVi: 'look up = tra cứu; look after = chăm sóc.' },
        ],
      },
    };
  }

  // Grammar default
  return {
    topicItemId,
    titleEn,
    titleVi,
    pedagogicalFocus: 'grammar',
    cefrEstimate: found?.item.cefrRange || 'A2–B1',
    step1LeadIn: {
      situationVi: `Chuyên đề "${titleVi}" là kiến thức trọng tâm trong chương trình Tiếng Anh 8–9 Global Success và thường xuyên xuất hiện trong cả phần Trắc nghiệm lẫn Viết lại / Kết hợp câu.`,
      exampleEn: 'If students manage their time well, they can reduce stress before the entrance exam.',
      guidingQuestionsVi: [
        'Cấu trúc này dùng để diễn tả ý nghĩa hoặc quan hệ logic nào trong câu?',
        'Những lỗi chia động từ hoặc liên kết mệnh đề nào học sinh lớp 9 hay mắc nhất?',
      ],
    },
    step2Discovery: {
      exampleAnalysisVi: `Phân tích bản chất chuyên đề "${titleVi}": ${summaryVi}`,
      structureComparisonVi: 'So sánh cấu trúc chuẩn với cách diễn đạt tương đương để sẵn sàng cho cả bài điền khuyết lẫn bài viết lại câu.',
      interactiveQuestion: {
        promptVi: `Chọn câu viết đúng chuẩn ngữ pháp đối với chuyên đề "${titleVi}":`,
        exampleEn: 'Kiểm tra nhận diện cấu trúc chuẩn lớp 9',
        options: [
          'If he studies hard, he will pass the entrance exam.',
          'If he will study hard, he passes the entrance exam.',
          'If he studied hard, he will pass the entrance exam.',
          'Unless he does not study hard, he will fail.',
        ],
        correctIndex: 0,
        feedbackVi: 'Tuyệt vời! Trong mệnh đề điều kiện (If) hoặc mệnh đề thời gian, ta dùng hiện tại đơn thay vì thì tương lai với "will".',
      },
      ruleConclusionVi: `Ghi nhớ: nắm vững công thức cốt lõi của "${titleVi}", dấu hiệu nhận biết và các trường hợp ngoại lệ hay ra thi.`,
    },
    step3KnowledgeConstruction: {
      conceptVi: `${titleVi} (${titleEn}): ${summaryVi}`,
      functionVi: 'Giúp học sinh diễn đạt chính xác quan hệ ngữ pháp và biến đổi câu linh hoạt mà không làm thay đổi nghĩa gốc.',
      formulasOrPatterns: [
        {
          title: 'Cấu trúc khẳng định chuẩn',
          pattern: 'S + V (chủ chốt theo chuyên đề) + O / Bổ ngữ',
          noteVi: 'Kiểm tra hòa hợp chủ ngữ – động từ và thì của mệnh đề.',
        },
        {
          title: 'Cấu trúc biến đổi / mở rộng',
          pattern: 'Cấu trúc tương đương trong viết lại hoặc kết hợp câu',
          noteVi: 'Lưu ý giữ nguyên nghĩa gốc và thì phù hợp phạm vi lớp 8–9.',
        },
      ],
      usagesVi: [
        'Dùng trong giao tiếp hằng ngày và viết câu chuẩn học thuật cấp THCS.',
        'Áp dụng trong bài đọc điền khuyết thông báo, trắc nghiệm ngữ pháp và viết lại câu.',
      ],
      signalWordsOrMarkers: ['Dấu hiệu thì / liên từ đặc trưng', 'Vị trí dấu phẩy giữa 2 mệnh đề', 'Giới hạn chương trình THCS (A2–B1)'],
      examples: [
        {
          en: 'Although the craft village is far from downtown, many tourists still visit it.',
          vi: 'Mặc dù làng nghề cách xa trung tâm thành phố, nhiều du khách vẫn đến thăm.',
          highlightNote: 'Không dùng "but" khi đã có "although"',
        },
        {
          en: 'Minh wishes he had more free time to take an eco-tour this weekend.',
          vi: 'Minh ước mình có nhiều thời gian rảnh hơn để đi du lịch sinh thái cuối tuần này.',
          highlightNote: 'Wish cho hiện tại (lớp 9)',
        },
      ],
      specialCasesOrExceptionsVi: [
        'Không đưa Câu điều kiện loại 2, loại 3 hoặc Câu ước cho quá khứ vào phạm vi ôn thi đại trà lớp 10.',
        'Chú ý chủ ngữ không đếm được và đại từ bất định luôn đi với động từ số ít.',
      ],
      domainSpecificNotesVi: 'Mẹo nhớ nhanh: Đọc kỹ xem câu yêu cầu điền 1 từ/cụm từ hay biến đổi tương đương cả câu để tránh mất điểm đáng tiếc.',
    },
    step4KeyTakeaways: {
      summaryBulletsVi: [
        `Xác định đúng chức năng và công thức của "${titleVi}".`,
        'Kiểm tra sự hòa hợp thì và chủ ngữ – động từ.',
        'Tránh các lỗi sai phổ biến khi kết hợp hoặc viết lại câu.',
      ],
      summaryTable: [
        { label: 'Nhận biết nhanh', detail: 'Tìm từ khóa / dấu hiệu thì / liên từ', example: 'if, unless, wish, although, so...that' },
        { label: 'Kiểm tra bẫy', detail: 'Chủ ngữ số ít/nhiều, phủ định kép, thừa liên từ', example: 'Although ... (no but)' },
        { label: 'Chốt đáp án', detail: 'Đọc lại câu hoàn chỉnh về cả ngữ pháp và nghĩa', example: 'Đúng chuẩn A2–B1' },
      ],
      memoryAnchorVi: 'Đọc ngữ cảnh — Bắt từ khóa — Loại đáp án sai cấu trúc.',
    },
    step5ExamTips: {
      commonMistakesVi: [
        'Dùng thừa liên từ (ví dụ: Although... but..., Because... so...).',
        'Quên lùi thì hoặc không đổi đại từ/trạng ngữ trong câu tường thuật.',
      ],
      distractorAnalysisVi: [
        'Đáp án nhiễu thường đúng nghĩa tiếng Việt nhưng sai cấu trúc (ví dụ: Despite + mệnh đề, Suggest + to V).',
      ],
      solvingStepsVi: [
        'Bước 1: Xác định chuyên đề ngữ pháp câu đang hỏi.',
        'Bước 2: Loại ngay các phương án sai cấu trúc cơ bản.',
        'Bước 3: Đối chiếu thì, chủ ngữ và nghĩa gốc để chốt 1 đáp án duy nhất.',
      ],
      confusableStructuresVi: [
        { pair: 'Although + clause vs Despite + N/V-ing', distinctionVi: 'Although đi với S + V; Despite/In spite of đi với cụm danh từ hoặc V-ing.' },
        { pair: 'Because + clause vs Because of + N/V-ing', distinctionVi: 'Phân biệt dựa vào việc phía sau có động từ chia thì hay không.' },
      ],
    },
  };
}

function makeSampleQuestion(
  num: number,
  opts: Partial<QuestionItem> & {
    exerciseType: ExerciseTypeId;
    strand: QuestionItem['strand'];
    cognitiveLevel: CognitiveLevel;
    topic: string;
    knowledgeTarget: string;
    prompt: string;
    options: [string, string, string, string];
    correctIndex: number;
    detailedExplanationVi: string;
    vietnameseTranslation: string;
    memoryRuleOrExample: string;
  }
): QuestionItem {
  return {
    id: `sample_q_${num}_${opts.exerciseType}`,
    number: num,
    exerciseType: opts.exerciseType,
    strand: opts.strand,
    topic: opts.topic,
    knowledgeTarget: opts.knowledgeTarget,
    cefrEstimate: opts.cefrEstimate || (opts.cognitiveLevel === 'nhan_biet' ? 'A2' : 'B1'),
    cognitiveLevel: opts.cognitiveLevel,
    instruction:
      opts.instruction ||
      'Chọn phương án đúng nhất (A, B, C hoặc D) để hoàn thành câu hỏi.',
    prompt: opts.prompt,
    phoneticSegments: opts.phoneticSegments,
    dialogueLines: opts.dialogueLines,
    options: opts.options,
    correctIndex: opts.correctIndex,
    passageId: opts.passageId,
    explanation: {
      correctAnswerSummary: `Đáp án đúng là ${['A', 'B', 'C', 'D'][opts.correctIndex]} (${opts.options[opts.correctIndex]}).`,
      testedKnowledge: opts.knowledgeTarget,
      detailedExplanationVi: opts.detailedExplanationVi,
      distractorReasonsVi:
        opts.explanation?.distractorReasonsVi || [
          'Phương án A: kiểm tra đối chiếu với quy tắc chuẩn của câu.',
          'Phương án B: kiểm tra đối chiếu với quy tắc chuẩn của câu.',
          'Phương án C: kiểm tra đối chiếu với quy tắc chuẩn của câu.',
          'Phương án D: kiểm tra đối chiếu với quy tắc chuẩn của câu.',
        ],
      vietnameseTranslation: opts.vietnameseTranslation,
      memoryRuleOrExample: opts.memoryRuleOrExample,
      readingEvidence: opts.explanation?.readingEvidence,
      ipaBreakdown: opts.explanation?.ipaBreakdown,
      dialogueCoherenceNote: opts.explanation?.dialogueCoherenceNote,
      transformationSteps: opts.explanation?.transformationSteps,
      encouragement:
        opts.cognitiveLevel === 'van_dung'
          ? 'Câu vận dụng này rất hay gặp khi phân hóa điểm 8–9+. Tiếp tục phát huy nhé!'
          : 'Bạn đang nắm rất chắc nền tảng kiến thức trọng tâm lớp 9!',
    },
  };
}

export const SAMPLE_PRACTICE_EXAM_40: GeneratedQuizBundle = (() => {
  const passages: ReadingPassage[] = [
    {
      id: 'exam_p_ann',
      title: 'Green Community Clean-Up Day',
      passageType: 'announcement',
      topicName: 'Local Community (Global Success 9 - Unit 1)',
      wordCount: 102,
      content:
        'COMMUNITY GREEN DAY NOTICE\n' +
        'Our neighbourhood committee is organising a clean-up morning this Sunday at the central park. All teenagers and families are warmly invited to join [17] ______ preserve our green space. Volunteers will plant trees, sort plastic bottles, and paint old benches. Please arrive at 7:30 a.m. and bring a reusable water bottle to avoid single-use plastic. Gardening gloves and tools will be provided at the main gate. Participants should wear [18] ______ shoes for outdoor work. If you wish to register your group in advance, please [19] ______ the youth leader before Friday afternoon.',
    },
    {
      id: 'exam_p_cloze',
      title: 'Managing Stress in the Final School Year',
      passageType: 'topic_cloze',
      topicName: 'Healthy Living for Teens (Global Success 9 - Unit 3)',
      wordCount: 164,
      content:
        'Grade 9 is an exciting but demanding year for many Vietnamese students as they prepare for the high school entrance exam. Some teenagers feel stressed out when homework piles up. [20] ______, building healthy daily habits can make a big difference. First, students should create a realistic study timetable and give priority [21] ______ important subjects instead of studying all night. Second, taking short breaks between lessons helps the brain stay fresh and focused. Many school counsellors also encourage teens to [22] ______ regular exercise, such as cycling or jogging in the park. Getting enough sleep is equally essential because tired students often find it hard to [23] ______ new vocabulary or solve complex problems. Finally, talking openly with parents and friends provides emotional [24] ______ during busy exam weeks. When teens balance study and rest wisely, they feel calmer and more optimistic about their goals.',
    },
    {
      id: 'exam_p_read',
      title: 'Bat Trang Pottery Village: Tradition Meets Modernity',
      passageType: 'reading_comprehension',
      topicName: 'Local Community & Vietnamese Lifestyle (Global Success 9)',
      wordCount: 192,
      content:
        'Located about thirteen kilometres from the centre of Ha Noi, Bat Trang is one of the oldest pottery villages in Viet Nam. For centuries, local artisans have passed down the art of shaping clay and glazing ceramic bowls from one generation to the next. In the past, villagers mainly produced simple household items such as teapots, plates, and jars for daily use. Today, however, Bat Trang has changed significantly to meet modern tastes and attract international visitors.\n\n' +
        'Walk along the narrow village lanes, and you will see workshops displaying both traditional blue-and-white ceramics and creative modern designs. Many families have opened hands-on studios where tourists and students can try making their own cups on a spinning wheel. Although machine-made goods are cheaper and faster to produce, skilled craftsmen still insist on hand-painting delicate patterns because buyers value unique quality. Besides selling products locally, several workshops now export ceramics abroad through online platforms. As a result, young people in the village feel prouder of their heritage and are eager to continue this traditional craft while protecting the environment with cleaner kilns.',
    },
  ];

  // Language: 16 total -> 12 NB, 2 TH, 2 VD
  // Reading: 14 total -> 4 NB, 8 TH, 2 VD
  // Writing: 10 total -> 0 NB, 2 TH, 8 VD
  const questions: QuestionItem[] = [
    // I. Pronunciation (Q1-2: 2 NB)
    makeSampleQuestion(1, {
      exerciseType: 'pronunciation',
      strand: 'Language',
      cognitiveLevel: 'nhan_biet',
      topic: 'Local Community',
      knowledgeTarget: 'Pronunciation of -ed endings',
      instruction: 'Mark the letter A, B, C, or D to indicate the word whose underlined part is pronounced differently.',
      prompt: 'Choose the word whose underlined part is pronounced differently from that of the others.',
      options: ['preserv[u]ed[/u]', 'explor[u]ed[/u]', 'collect[u]ed[/u]', 'clean[u]ed[/u]'],
      correctIndex: 2,
      detailedExplanationVi: 'Từ "collected" có âm cuối nguyên thể là /t/ nên đuôi -ed phát âm là /ɪd/. Ba từ còn lại có âm cuối hữu thanh (/v/, /r/, /n/) nên đuôi -ed đọc là /d/.',
      vietnameseTranslation: 'preserved (bảo tồn), explored (khám phá), collected (thu gom), cleaned (dọn sạch).',
      memoryRuleOrExample: 'Quy tắc -ed: tận cùng /t, d/ đọc /ɪd/; vô thanh đọc /t/; hữu thanh đọc /d/.',
      explanation: {
        correctAnswerSummary: 'C. collect[u]ed[/u] (/ɪd/)',
        testedKnowledge: 'Phát âm đuôi -ed',
        detailedExplanationVi: '"collected" có âm cuối nguyên thể là /t/ nên đọc /ɪd/; các từ còn lại đọc /d/.',
        distractorReasonsVi: [
          'preserved /prɪˈzɜːvd/ -> đuôi -ed đọc /d/.',
          'explored /ɪkˈsplɔːd/ -> đuôi -ed đọc /d/.',
          'collected /kəˈlektɪd/ -> đuôi -ed đọc /ɪd/ (Đúng).',
          'cleaned /kliːnd/ -> đuôi -ed đọc /d/.',
        ],
        vietnameseTranslation: 'bảo tồn / khám phá / thu gom / dọn dẹp.',
        memoryRuleOrExample: 'Sau /t/ và /d/, hậu tố -ed luôn đọc thành 1 âm tiết /ɪd/.',
        ipaBreakdown: ['preserved /prɪˈzɜːvd/', 'explored /ɪkˈsplɔːd/', 'collected /kəˈlektɪd/', 'cleaned /kliːnd/'],
        encouragement: 'Rất tốt! Nắm chắc quy tắc phát âm đuôi -ed giúp bạn ăn điểm chắc chắn ở câu đầu tiên.',
      },
    }),
    makeSampleQuestion(2, {
      exerciseType: 'pronunciation',
      strand: 'Language',
      cognitiveLevel: 'nhan_biet',
      topic: 'City Life',
      knowledgeTarget: 'Monophthongs /æ/ vs /ɑː/',
      instruction: 'Mark the letter A, B, C, or D to indicate the word whose underlined part is pronounced differently.',
      prompt: 'Choose the word whose underlined part differs from the other three in pronunciation.',
      options: ['h[u]a[/u]ndicraft', 'tr[u]a[/u]ffic', '[u]a[/u]rtisan', 'f[u]a[/u]mily'],
      correctIndex: 2,
      detailedExplanationVi: 'Trong "artisan", chữ "a" đứng trước "r" đọc là /ɑː/ (/ˈɑːtɪzæn/). Ba từ còn lại có chữ "a" đọc là /æ/.',
      vietnameseTranslation: 'handicraft (đồ thủ công), traffic (giao thông), artisan (nghệ nhân), family (gia đình).',
      memoryRuleOrExample: 'Tổ hợp ar thường tạo nguyên âm dài /ɑː/ (artisan, market, park).',
      explanation: {
        correctAnswerSummary: 'C. artisan (/ɑː/)',
        testedKnowledge: 'Nguyên âm đơn /æ/ và /ɑː/',
        detailedExplanationVi: '"artisan" đọc /ɑː/, còn handicraft, traffic, family đều đọc /æ/.',
        distractorReasonsVi: [
          'handicraft /ˈhændikrɑːft/ -> /æ/.',
          'traffic /ˈtræfɪk/ -> /æ/.',
          'artisan /ˈɑːtɪzæn/ -> /ɑː/ (Đúng).',
          'family /ˈfæməli/ -> /æ/.',
        ],
        vietnameseTranslation: 'thủ công mỹ nghệ / giao thông / nghệ nhân / gia đình.',
        memoryRuleOrExample: 'Phân biệt nhanh: "ar" trong âm tiết nhấn thường đọc /ɑː/.',
        ipaBreakdown: ['handicraft /ˈhændikrɑːft/', 'traffic /ˈtræfɪk/', 'artisan /ˈɑːtɪzæn/', 'family /ˈfæməli/'],
        encouragement: 'Xuất sắc! Nhận diện đúng nguyên âm đơn theo phiên âm IPA.',
      },
    }),

    // II. Vocab & Grammar (Q3-14: 12 Qs -> 10 NB + 2 TH)
    // 7 Vocab: 3 word choice, 1 word form, 1 collocation, 1 phrasal verb, 1 preposition
    // 5 Grammar: Quantifier, Verb tense, Verb form, Relative pronoun, Modal verb (tracks: Quantifiers, Verb tenses, Verb forms, Relative pronouns, Modal verbs; leaving S-V agreement & Articles available for IV/V)
    makeSampleQuestion(3, {
      exerciseType: 'vocab_grammar',
      strand: 'Language',
      cognitiveLevel: 'nhan_biet',
      topic: 'Our Experiences',
      knowledgeTarget: 'Present perfect',
      prompt: 'Mai ______ a guided eco-tour to Cuc Phuong National Park twice.',
      options: ['takes', 'has taken', 'is taking', 'will take'],
      correctIndex: 1,
      detailedExplanationVi: 'Có trạng từ chỉ số lần trải nghiệm "twice" nên chia thì Hiện tại hoàn thành (has + V3).',
      vietnameseTranslation: 'Mai đã tham gia chuyến du lịch sinh thái có hướng dẫn tới Vườn quốc gia Cúc Phương hai lần rồi.',
      memoryRuleOrExample: 'Số lần trải nghiệm (once, twice, three times) -> Hiện tại hoàn thành.',
    }),
    makeSampleQuestion(4, {
      exerciseType: 'vocab_grammar',
      strand: 'Language',
      cognitiveLevel: 'nhan_biet',
      topic: 'Vietnamese Lifestyle: Then and Now',
      knowledgeTarget: 'Verbs + to-infinitive',
      prompt: 'More young people nowadays decide ______ traditional crafts alongside modern jobs.',
      options: ['learn', 'learning', 'to learn', 'learned'],
      correctIndex: 2,
      detailedExplanationVi: 'Động từ "decide" luôn đi với động từ nguyên mẫu có "to" (decide to V).',
      vietnameseTranslation: 'Ngày nay có nhiều bạn trẻ quyết định học các nghề truyền thống song song với công việc hiện đại.',
      memoryRuleOrExample: 'decide / plan / promise / agree + to V.',
    }),
    makeSampleQuestion(5, {
      exerciseType: 'vocab_grammar',
      strand: 'Language',
      cognitiveLevel: 'nhan_biet',
      topic: 'Tourism',
      knowledgeTarget: 'Relative pronouns',
      prompt: 'The tour guide ______ showed us around Hoi An Ancient Town spoke fluent English.',
      options: ['which', 'who', 'whose', 'whom'],
      correctIndex: 1,
      detailedExplanationVi: 'Danh từ đứng trước là chỉ người ("The tour guide") và làm chủ ngữ cho động từ "showed" nên dùng đại từ quan hệ "who".',
      vietnameseTranslation: 'Người hướng dẫn viên du lịch đã dẫn chúng tôi đi tham quan Phố cổ Hội An nói tiếng Anh rất trôi chảy.',
      memoryRuleOrExample: 'N (người) + who + V.',
    }),
    makeSampleQuestion(6, {
      exerciseType: 'vocab_grammar',
      strand: 'Language',
      cognitiveLevel: 'nhan_biet',
      topic: 'Electronic Devices',
      knowledgeTarget: 'Quantifiers',
      prompt: 'Could you give me ______ advice on choosing a lightweight e-reader for reading English books?',
      options: ['many', 'a few', 'some', 'several'],
      correctIndex: 2,
      detailedExplanationVi: '"advice" (lời khuyên) là danh từ không đếm được nên chỉ đi với "some" trong lời đề nghị; many, a few, several chỉ dùng với danh từ đếm được số nhiều.',
      vietnameseTranslation: 'Bạn có thể cho mình một vài lời khuyên để chọn máy đọc sách nhẹ đọc sách tiếng Anh không?',
      memoryRuleOrExample: 'advice / information / homework là danh từ không đếm được -> dùng some / much / a little.',
    }),
    makeSampleQuestion(7, {
      exerciseType: 'vocab_grammar',
      strand: 'Language',
      cognitiveLevel: 'nhan_biet',
      topic: 'Healthy Living for Teens',
      knowledgeTarget: 'Modal verbs in first conditional sentences',
      prompt: 'If you finish your homework early this evening, you ______ watch your favourite documentary.',
      options: ['can', 'had to', 'would', 'mustn’t'],
      correctIndex: 0,
      detailedExplanationVi: 'Câu điều kiện loại 1 dùng động từ khuyết thiếu "can" diễn tả sự cho phép hoặc khả năng có thể thực hiện.',
      vietnameseTranslation: 'Nếu tối nay con làm xong bài tập sớm, con có thể xem bộ phim tài liệu yêu thích.',
      memoryRuleOrExample: 'If + S + V(hiện tại đơn), S + can / may / might / should + V.',
    }),
    makeSampleQuestion(8, {
      exerciseType: 'vocab_grammar',
      strand: 'Language',
      cognitiveLevel: 'nhan_biet',
      topic: 'City Life',
      knowledgeTarget: 'Prepositions',
      prompt: 'Public parks and clean libraries make our neighbourhood very popular ______ families.',
      options: ['with', 'at', 'of', 'between'],
      correctIndex: 0,
      detailedExplanationVi: 'Cụm tính từ + giới từ chuẩn là "be popular with someone" (được nhiều người ưa chuộng).',
      vietnameseTranslation: 'Công viên công cộng và thư viện sạch đẹp khiến khu dân cư của chúng tôi rất được các gia đình ưa thích.',
      memoryRuleOrExample: 'be popular with + đối tượng được yêu thích.',
    }),
    makeSampleQuestion(9, {
      exerciseType: 'vocab_grammar',
      strand: 'Language',
      cognitiveLevel: 'nhan_biet',
      topic: 'Local Community',
      knowledgeTarget: 'Phrasal verbs',
      prompt: 'We should ______ single-use plastic bags by bringing canvas totes to the market.',
      options: ['cut down on', 'look forward to', 'get on with', 'run out of'],
      correctIndex: 0,
      detailedExplanationVi: '"cut down on" nghĩa là cắt giảm (rác thải nhựa dùng một lần), phù hợp hoàn toàn với ngữ cảnh bảo vệ môi trường.',
      vietnameseTranslation: 'Chúng ta nên cắt giảm túi ni-lông dùng một lần bằng cách mang túi vải đi chợ.',
      memoryRuleOrExample: 'cut down on = reduce (cắt giảm).',
    }),
    makeSampleQuestion(10, {
      exerciseType: 'vocab_grammar',
      strand: 'Language',
      cognitiveLevel: 'nhan_biet',
      topic: 'Career Choices',
      knowledgeTarget: 'Word form',
      prompt: 'Before choosing a career, students need clear guidance and ______ from their teachers.',
      options: ['encourage', 'encouragement', 'encouraging', 'encouraged'],
      correctIndex: 1,
      detailedExplanationVi: 'Liên từ "and" nối song song danh từ "guidance" với một danh từ khác là "encouragement" (sự động viên).',
      vietnameseTranslation: 'Trước khi chọn nghề, học sinh cần sự định hướng rõ ràng và lời động viên từ thầy cô.',
      memoryRuleOrExample: 'Cấu trúc song song: Noun + and + Noun.',
    }),
    makeSampleQuestion(11, {
      exerciseType: 'vocab_grammar',
      strand: 'Language',
      cognitiveLevel: 'nhan_biet',
      topic: 'Healthy Living for Teens',
      knowledgeTarget: 'Collocations',
      prompt: 'Teachers often advise Grade 9 students to ______ priority to core subjects before exams.',
      options: ['make', 'do', 'give', 'take'],
      correctIndex: 2,
      detailedExplanationVi: 'Cụm từ cố định (collocation) trong Unit 3 Tiếng Anh 9 là "give priority to something" (ưu tiên cho việc gì).',
      vietnameseTranslation: 'Thầy cô thường khuyên học sinh lớp 9 dành sự ưu tiên cho các môn trọng tâm trước kỳ thi.',
      memoryRuleOrExample: 'give priority to + N / V-ing.',
    }),
    makeSampleQuestion(12, {
      exerciseType: 'vocab_grammar',
      strand: 'Language',
      cognitiveLevel: 'nhan_biet',
      topic: 'Remembering the Past',
      knowledgeTarget: 'Word choice',
      prompt: 'The ancient stone bridge has been carefully ______ so future generations can admire it.',
      options: ['preserved', 'invented', 'delayed', 'complained'],
      correctIndex: 0,
      detailedExplanationVi: '"preserve" nghĩa là bảo tồn, gìn giữ di sản/công trình cổ; phù hợp nghĩa với "ancient stone bridge".',
      vietnameseTranslation: 'Cây cầu đá cổ đã được bảo tồn cẩn thận để các thế hệ tương lai có thể chiêm ngưỡng.',
      memoryRuleOrExample: 'preserve heritage / monuments (bảo tồn di sản).',
    }),
    makeSampleQuestion(13, {
      exerciseType: 'vocab_grammar',
      strand: 'Language',
      cognitiveLevel: 'thong_hieu',
      topic: 'Natural Wonders of the World',
      knowledgeTarget: 'Word choice',
      prompt: 'Visitors need an official ______ before entering the core zone of the national park.',
      options: ['permit', 'itinerary', 'privacy', 'facility'],
      correctIndex: 0,
      detailedExplanationVi: '"permit" (danh từ) nghĩa là giấy phép ra vào; itinerary là lịch trình; privacy là sự riêng tư; facility là cơ sở vật chất.',
      vietnameseTranslation: 'Du khách cần giấy phép chính thức trước khi đi vào vùng lõi của vườn quốc gia.',
      memoryRuleOrExample: 'official permit = giấy phép chính thức (Unit 7 lớp 9).',
    }),
    makeSampleQuestion(14, {
      exerciseType: 'vocab_grammar',
      strand: 'Language',
      cognitiveLevel: 'thong_hieu',
      topic: 'World Englishes',
      knowledgeTarget: 'Word choice',
      prompt: 'Being ______ in both Vietnamese and English opens up many international study opportunities.',
      options: ['fluent', 'bustling', 'helpless', 'repetitive'],
      correctIndex: 0,
      detailedExplanationVi: '"fluent in + ngôn ngữ" nghĩa là thông thạo, trôi chảy một thứ tiếng.',
      vietnameseTranslation: 'Thông thạo cả tiếng Việt lẫn tiếng Anh mở ra nhiều cơ hội học tập quốc tế.',
      memoryRuleOrExample: 'be fluent in a language.',
    }),

    // III. Communication (Q15-16: 2 VD)
    makeSampleQuestion(15, {
      exerciseType: 'communication',
      strand: 'Language',
      cognitiveLevel: 'van_dung',
      topic: 'Inviting and accepting invitations',
      knowledgeTarget: 'Inviting and accepting invitations',
      instruction: 'Mark the letter A, B, C, or D to indicate the best arrangement of utterances to make a meaningful exchange.',
      prompt: 'Arrange the following 3 utterances into a logical exchange:',
      dialogueLines: [
        'a. Lan: Yes, I’d love to! Should I bring my camera?',
        'b. Minh: Would you like to visit the pottery village with my class this Saturday?',
        'c. Minh: Good idea! The ceramic workshops are super colourful.',
      ],
      options: ['b - a - c', 'a - b - c', 'b - c - a', 'c - a - b'],
      correctIndex: 0,
      detailedExplanationVi: 'Minh đưa ra lời mời đi thăm làng gốm (b) -> Lan nhận lời và hỏi có nên mang máy ảnh không (a) -> Minh khen đó là ý kiến hay và giải thích lý do (c).',
      vietnameseTranslation: 'b: Cậu có muốn đi thăm làng gốm với lớp tớ thứ Bảy này không? -> a: Có chứ, tớ thích lắm! Tớ có nên mang máy ảnh không? -> c: Ý hay đấy! Các xưởng gốm rất nhiều màu sắc.',
      memoryRuleOrExample: 'Lời mời (Would you like...?) luôn mở đầu, theo sau là nhận lời và câu hỏi phụ.',
      explanation: {
        correctAnswerSummary: 'A. b - a - c',
        testedKnowledge: 'Mời và nhận lời mời (3 lượt lời)',
        detailedExplanationVi: 'Lượt b là lời mời trực tiếp; lượt a phản hồi nhận lời + hỏi chi tiết; lượt c xác nhận.',
        distractorReasonsVi: [
          'b - a - c: Mạch thoại tự nhiên nhất (Đúng).',
          'a - b - c: Bắt đầu bằng "Yes, I’d love to!" là phi logic.',
          'b - c - a: Chưa ai hỏi máy ảnh mà Minh đã trả lời "Good idea!".',
          'c - a - b: Đảo ngược hoàn toàn trình tự mở – kết.',
        ],
        vietnameseTranslation: 'Minh mời Lan đi làng gốm vào thứ Bảy.',
        memoryRuleOrExample: 'Xác định lượt khởi xướng trước, sau đó kiểm tra cặp hỏi – đáp.',
        dialogueCoherenceNote: '"Good idea!" ở câu c đáp trực tiếp cho câu hỏi "Should I bring my camera?" ở câu a.',
        encouragement: 'Rất nhạy bén trong việc bắt mạch liên kết hội thoại!',
      },
    }),
    makeSampleQuestion(16, {
      exerciseType: 'communication',
      strand: 'Language',
      cognitiveLevel: 'van_dung',
      topic: 'Seeking help and responding',
      knowledgeTarget: 'Seeking help and responding',
      instruction: 'Mark the letter A, B, C, or D to indicate the best arrangement of utterances to make a meaningful exchange.',
      prompt: 'Arrange the following 4 utterances into a meaningful exchange:',
      dialogueLines: [
        'a. Tom: Not at all. Just tap the dictionary icon at the top right corner.',
        'b. Hoa: Excuse me, Tom. Do you mind showing me how to look up words on this e-reader?',
        'c. Hoa: Oh, I see it now. Thank you very much!',
        'd. Tom: You’re welcome. Let me know if you need any more help.',
      ],
      options: ['b - a - c - d', 'a - b - c - d', 'b - c - a - d', 'd - b - a - c'],
      correctIndex: 0,
      detailedExplanationVi: 'Hoa nhờ Tom hướng dẫn (b) -> Tom sẵn lòng ("Not at all") và chỉ nút từ điển (a) -> Hoa thấy rồi và cảm ơn (c) -> Tom đáp lời cảm ơn (d).',
      vietnameseTranslation: 'b: Xin lỗi Tom, bạn có phiền chỉ mình cách tra từ trên máy đọc sách này không? -> a: Không phiền chút nào. Bạn chỉ cần chạm vào biểu tượng từ điển góc trên bên phải. -> c: Ồ, mình thấy rồi. Cảm ơn nhiều nhé! -> d: Không có gì.',
      memoryRuleOrExample: 'Do you mind + V-ing? -> Đáp sẵn lòng: Not at all.',
      explanation: {
        correctAnswerSummary: 'A. b - a - c - d',
        testedKnowledge: 'Tìm kiếm sự giúp đỡ và cảm ơn (4 lượt lời)',
        detailedExplanationVi: 'Thứ tự: Nhờ giúp (b) -> Chỉ dẫn (a) -> Cảm ơn (c) -> Đáp lễ (d).',
        distractorReasonsVi: [
          'b - a - c - d: Chính xác tuyệt đối (Đúng).',
          'a - b - c - d: Trả lời "Not at all" trước khi được hỏi.',
          'b - c - a - d: Cảm ơn trước khi được chỉ dẫn.',
          'd - b - a - c: Đáp "You’re welcome" đứng đầu hội thoại là sai.',
        ],
        vietnameseTranslation: 'Hoa nhờ Tom chỉ cách tra từ trên máy đọc sách.',
        memoryRuleOrExample: 'Cặp kề chuẩn: Thank you (c) luôn đứng ngay trước You’re welcome (d).',
        dialogueCoherenceNote: 'Từ "it" trong "Oh, I see it now" (c) quy chiếu về "the dictionary icon" (a).',
        encouragement: 'Xuất sắc! Bạn đã nắm rõ kỹ thuật ghép cặp kề và từ quy chiếu.',
      },
    }),

    // IV. Announcement Cloze (Q17-19: 2 NB + 1 TH; unused grammar: Verb forms / Article)
    makeSampleQuestion(17, {
      exerciseType: 'announcement_cloze',
      strand: 'Reading',
      cognitiveLevel: 'nhan_biet',
      topic: 'Local Community',
      knowledgeTarget: 'To-infinitive of purpose',
      passageId: 'exam_p_ann',
      instruction: 'Read the announcement and choose the best option to fit each blank.',
      prompt: 'Blank [17]: "...are warmly invited to join [17] ______ preserve our green space."',
      options: ['in order to', 'because of', 'although', 'despite'],
      correctIndex: 0,
      detailedExplanationVi: 'Phía sau chỗ trống là động từ nguyên thể "preserve" chỉ mục đích tham gia dọn dẹp -> dùng "in order to" (để).',
      vietnameseTranslation: 'Tất cả thanh thiếu niên và gia đình được trân trọng mời tham gia để gìn giữ không gian xanh.',
      memoryRuleOrExample: 'in order to + V(nguyên thể) = để làm gì (không trùng các mục đã thi ở Phần II).',
      explanation: {
        correctAnswerSummary: 'A. in order to',
        testedKnowledge: 'Cấu trúc chỉ mục đích (chưa thi ở Phần II)',
        detailedExplanationVi: 'Cần cụm từ đi trước động từ nguyên thể "preserve" để chỉ mục đích.',
        distractorReasonsVi: [
          'in order to + V nguyên thể -> đúng ngữ pháp và nghĩa (Đúng).',
          'because of + N/V-ing -> sai cấu trúc.',
          'although + mệnh đề -> sai cấu trúc.',
          'despite + N/V-ing -> sai cấu trúc.',
        ],
        vietnameseTranslation: '...mời tham gia để bảo vệ không gian xanh của chúng ta.',
        memoryRuleOrExample: 'in order to / so as to + V.',
        readingEvidence: '"invited to join [17] ______ preserve our green space."',
        encouragement: 'Chính xác!',
      },
    }),
    makeSampleQuestion(18, {
      exerciseType: 'announcement_cloze',
      strand: 'Reading',
      cognitiveLevel: 'nhan_biet',
      topic: 'Local Community',
      knowledgeTarget: 'Word form',
      passageId: 'exam_p_ann',
      instruction: 'Read the announcement and choose the best option to fit each blank.',
      prompt: 'Blank [18]: "Participants should wear [18] ______ shoes for outdoor work."',
      options: ['comfort', 'comfortable', 'comfortably', 'comforting'],
      correctIndex: 1,
      detailedExplanationVi: 'Trước danh từ "shoes" cần một tính từ mô tả tính chất êm ái, thoải mái -> "comfortable".',
      vietnameseTranslation: 'Người tham gia nên đi giày thoải mái cho công việc ngoài trời.',
      memoryRuleOrExample: 'Adj + Noun: comfortable shoes.',
      explanation: {
        correctAnswerSummary: 'B. comfortable',
        testedKnowledge: 'Word form (Tính từ bổ nghĩa danh từ)',
        detailedExplanationVi: '"shoes" là danh từ nên đứng trước nó là tính từ "comfortable".',
        distractorReasonsVi: [
          'comfort: danh từ/động từ, không phù hợp.',
          'comfortable: tính từ nghĩa là thoải mái (Đúng).',
          'comfortably: trạng từ.',
          'comforting: tính từ nghĩa là an ủi tinh thần, sai nghĩa.',
        ],
        vietnameseTranslation: 'Người tham gia nên mang giày êm ái cho việc ngoài trời.',
        memoryRuleOrExample: 'Trước danh từ dùng tính từ (Adj + N).',
        readingEvidence: '"wear [18] ______ shoes"',
        encouragement: 'Chuẩn xác!',
      },
    }),
    makeSampleQuestion(19, {
      exerciseType: 'announcement_cloze',
      strand: 'Reading',
      cognitiveLevel: 'thong_hieu',
      topic: 'Local Community',
      knowledgeTarget: 'Word choice',
      passageId: 'exam_p_ann',
      instruction: 'Read the announcement and choose the best option to fit each blank.',
      prompt: 'Blank [19]: "If you wish to register your group in advance, please [19] ______ the youth leader before Friday afternoon."',
      options: ['contact', 'delay', 'attend', 'memorise'],
      correctIndex: 0,
      detailedExplanationVi: 'Để đăng ký nhóm tham gia trước ngày Chủ nhật, cần "contact" (liên hệ) trưởng nhóm thanh niên.',
      vietnameseTranslation: 'Nếu bạn muốn đăng ký nhóm trước, vui lòng liên hệ trưởng nhóm thanh niên trước chiều thứ Sáu.',
      memoryRuleOrExample: 'contact someone = liên hệ với ai.',
      explanation: {
        correctAnswerSummary: 'A. contact',
        testedKnowledge: 'Word choice trong thông báo',
        detailedExplanationVi: 'Chỉ "contact" (liên hệ) hợp nghĩa với việc đăng ký trước với người phụ trách.',
        distractorReasonsVi: [
          'contact: liên hệ (Đúng).',
          'delay: trì hoãn, sai nghĩa.',
          'attend: tham dự (thường đi với sự kiện, không đi trực tiếp với youth leader theo nghĩa đăng ký).',
          'memorise: ghi nhớ, sai nghĩa.',
        ],
        vietnameseTranslation: '...vui lòng liên hệ với trưởng nhóm thanh niên.',
        memoryRuleOrExample: 'contact + person / office.',
        readingEvidence: '"register your group in advance, please [19] ______ the youth leader"',
        encouragement: 'Làm tốt lắm!',
      },
    }),

    // V. Topic Cloze (Q20-24: 2 NB + 3 TH -> total Reading NB becomes 4, Reading TH becomes 4 so far)
    // Specs: 1 Connector, 1 Preposition, 1 Collocation, 1 Word choice + 1 unused Grammar (e.g. Verb form after find it adj to V / S-V agreement)
    makeSampleQuestion(20, {
      exerciseType: 'topic_cloze',
      strand: 'Reading',
      cognitiveLevel: 'thong_hieu',
      topic: 'Healthy Living for Teens',
      knowledgeTarget: 'Connectors',
      passageId: 'exam_p_cloze',
      instruction: 'Read the text and choose the best word or phrase to fit each blank.',
      prompt: 'Blank [20]: "Some teenagers feel stressed out when homework piles up. [20] ______, building healthy daily habits can make a big difference."',
      options: ['However', 'Therefore', 'Moreover', 'Because'],
      correctIndex: 0,
      detailedExplanationVi: 'Câu trước nói học sinh bị căng thẳng; câu sau nêu giải pháp tích cực tạo khác biệt lớn -> mang ý tương phản nên chọn "However" (Tuy nhiên).',
      vietnameseTranslation: 'Tuy nhiên, xây dựng thói quen lành mạnh hằng ngày có thể tạo ra sự khác biệt lớn.',
      memoryRuleOrExample: 'Đầu câu có dấu phẩy và ý tương phản -> However.',
      explanation: {
        correctAnswerSummary: 'A. However',
        testedKnowledge: 'Từ nối tương phản (Connectors)',
        detailedExplanationVi: 'Hai câu mang quan hệ tương phản giữa áp lực và giải pháp tích cực.',
        distractorReasonsVi: [
          'However: Tuy nhiên, hợp dấu câu và nghĩa (Đúng).',
          'Therefore: Do đó (chỉ kết quả, không hợp nghĩa).',
          'Moreover: Hơn nữa (bổ sung cùng chiều).',
          'Because: Bởi vì (không đứng độc lập trước dấu phẩy).',
        ],
        vietnameseTranslation: 'Tuy nhiên, xây dựng thói quen sống khỏe hằng ngày có thể tạo khác biệt lớn.',
        memoryRuleOrExample: 'Câu A (vấn đề) + However, câu B (hướng tích cực).',
        readingEvidence: '"feel stressed out... [20] ______, building healthy daily habits can make a big difference."',
        encouragement: 'Rất tốt!',
      },
    }),
    makeSampleQuestion(21, {
      exerciseType: 'topic_cloze',
      strand: 'Reading',
      cognitiveLevel: 'nhan_biet',
      topic: 'Healthy Living for Teens',
      knowledgeTarget: 'Prepositions',
      passageId: 'exam_p_cloze',
      prompt: 'Blank [21]: "...create a realistic study timetable and give priority [21] ______ important subjects..."',
      options: ['to', 'on', 'for', 'with'],
      correctIndex: 0,
      detailedExplanationVi: 'Cụm từ chuẩn Unit 3 lớp 9 là "give priority to + danh từ".',
      vietnameseTranslation: '...lập thời khóa biểu thực tế và dành ưu tiên cho các môn học quan trọng.',
      memoryRuleOrExample: 'give priority to something.',
      explanation: {
        correctAnswerSummary: 'A. to',
        testedKnowledge: 'Giới từ (Preposition)',
        detailedExplanationVi: 'Danh từ "priority" trong cụm "give priority to" luôn đi với giới từ "to".',
        distractorReasonsVi: [
          'to: giới từ chuẩn của cụm give priority to (Đúng).',
          'on / for / with: sai kết hợp giới từ.',
          'for: không dùng sau give priority.',
          'with: không dùng sau give priority.',
        ],
        vietnameseTranslation: '...dành sự ưu tiên cho những môn quan trọng.',
        memoryRuleOrExample: 'give priority to = ưu tiên cho.',
        readingEvidence: '"give priority [21] ______ important subjects"',
        encouragement: 'Chính xác!',
      },
    }),
    makeSampleQuestion(22, {
      exerciseType: 'topic_cloze',
      strand: 'Reading',
      cognitiveLevel: 'nhan_biet',
      topic: 'Healthy Living for Teens',
      knowledgeTarget: 'Collocations',
      passageId: 'exam_p_cloze',
      prompt: 'Blank [22]: "...encourage teens to [22] ______ regular exercise, such as cycling or jogging..."',
      options: ['do', 'make', 'play', 'earn'],
      correctIndex: 0,
      detailedExplanationVi: 'Kết hợp từ tự nhiên với "exercise" (tập thể dục) là "do exercise".',
      vietnameseTranslation: 'Nhiều cố vấn học đường cũng khuyến khích thanh thiếu niên tập thể dục đều đặn.',
      memoryRuleOrExample: 'do regular exercise = tập thể dục đều đặn.',
      explanation: {
        correctAnswerSummary: 'A. do',
        testedKnowledge: 'Collocation (do exercise)',
        detailedExplanationVi: 'Động từ đi cùng "exercise" là "do".',
        distractorReasonsVi: [
          'do: do exercise là cụm cố định chuẩn (Đúng).',
          'make / play / earn: không đi cùng danh từ exercise theo nghĩa tập thể dục.',
          'play: dùng với tên môn thể thao có bóng/thi đấu (play football).',
          'earn: kiếm tiền/kinh nghiệm.',
        ],
        vietnameseTranslation: '...tập thể dục thường xuyên.',
        memoryRuleOrExample: 'do exercise / do homework / do yoga.',
        readingEvidence: '"encourage teens to [22] ______ regular exercise"',
        encouragement: 'Đúng rồi!',
      },
    }),
    makeSampleQuestion(23, {
      exerciseType: 'topic_cloze',
      strand: 'Reading',
      cognitiveLevel: 'thong_hieu',
      topic: 'Healthy Living for Teens',
      knowledgeTarget: 'Phrasal verbs / Word choice',
      passageId: 'exam_p_cloze',
      prompt: 'Blank [23]: "...tired students often find it hard to [23] ______ new vocabulary or solve complex problems."',
      options: ['memorise', 'hesitate', 'replace', 'pollute'],
      correctIndex: 0,
      detailedExplanationVi: '"memorise new vocabulary" nghĩa là ghi nhớ từ vựng mới, hợp logic với việc học sinh bị mệt mỏi thiếu ngủ.',
      vietnameseTranslation: '...học sinh mệt mỏi thường thấy khó ghi nhớ từ vựng mới hoặc giải các bài toán phức tạp.',
      memoryRuleOrExample: 'memorise vocabulary = ghi nhớ từ vựng.',
      explanation: {
        correctAnswerSummary: 'A. memorise',
        testedKnowledge: 'Word choice theo ngữ cảnh',
        detailedExplanationVi: 'Chỉ động từ "memorise" (ghi nhớ) phù hợp với tân ngữ "new vocabulary".',
        distractorReasonsVi: [
          'memorise: ghi nhớ, học thuộc (Đúng).',
          'hesitate: do dự, chần chừ.',
          'replace: thay thế.',
          'pollute: gây ô nhiễm.',
        ],
        vietnameseTranslation: '...thấy khó ghi nhớ từ vựng mới.',
        memoryRuleOrExample: 'memorise = learn by heart.',
        readingEvidence: '"find it hard to [23] ______ new vocabulary"',
        encouragement: 'Chính xác!',
      },
    }),
    makeSampleQuestion(24, {
      exerciseType: 'topic_cloze',
      strand: 'Reading',
      cognitiveLevel: 'thong_hieu',
      topic: 'Healthy Living for Teens',
      knowledgeTarget: 'Word form / Word choice',
      passageId: 'exam_p_cloze',
      prompt: 'Blank [24]: "Finally, talking openly with parents and friends provides emotional [24] ______ during busy exam weeks."',
      options: ['support', 'distraction', 'congestion', 'extinction'],
      correctIndex: 0,
      detailedExplanationVi: '"emotional support" nghĩa là sự hỗ trợ tinh thần; các từ distraction (sự phân tâm), congestion (tắc nghẽn), extinction (tuyệt chủng) không hợp nghĩa.',
      vietnameseTranslation: 'Cuối cùng, trò chuyện cởi mở với cha mẹ và bạn bè mang lại chỗ dựa tinh thần trong những tuần thi bận rộn.',
      memoryRuleOrExample: 'emotional support = sự hỗ trợ/nâng đỡ về mặt cảm xúc.',
      explanation: {
        correctAnswerSummary: 'A. support',
        testedKnowledge: 'Word choice (emotional support)',
        detailedExplanationVi: 'Sau tính từ "emotional" cần danh từ "support" (sự nâng đỡ, hỗ trợ).',
        distractorReasonsVi: [
          'support: sự hỗ trợ tinh thần (Đúng).',
          'distraction: sự xao nhãng (nghĩa tiêu cực).',
          'congestion: tắc nghẽn giao thông.',
          'extinction: sự tuyệt chủng.',
        ],
        vietnameseTranslation: '...mang lại sự hỗ trợ về mặt tinh thần.',
        memoryRuleOrExample: 'provide emotional support.',
        readingEvidence: '"provides emotional [24] ______ during busy exam weeks."',
        encouragement: 'Rất chắc tay!',
      },
    }),

    // VI. Reading Comprehension (Q25-30: 4 TH + 2 VD -> Reading total = 4 NB + 8 TH + 2 VD = 14)
    // Specs: Reference, Opposite, Closest, Main idea, Details, True/Not True/Not Mentioned
    makeSampleQuestion(25, {
      exerciseType: 'reading_comprehension',
      strand: 'Reading',
      cognitiveLevel: 'van_dung',
      topic: 'Local Community',
      knowledgeTarget: 'Main idea',
      passageId: 'exam_p_read',
      instruction: 'Read the passage and mark the letter A, B, C, or D to indicate the correct answer.',
      prompt: 'What is the passage mainly about?',
      options: [
        'How Bat Trang pottery village preserves its craft while adapting to modern life',
        'Why machine-made ceramic bowls are always better than handmade ones',
        'The history of Ha Noi public transport in the past century',
        'Problems tourists face when travelling to Viet Nam',
      ],
      correctIndex: 0,
      detailedExplanationVi: 'Đoạn 1 giới thiệu lịch sử nghề gốm truyền thống; đoạn 2 nói về sự thích nghi hiện đại (thiết kế mới, trải nghiệm cho khách, bán hàng trực tuyến) trong khi vẫn giữ nét thủ công tinh xảo.',
      vietnameseTranslation: 'Bài đọc chủ yếu nói về cách làng gốm Bát Tràng gìn giữ nghề truyền thống đồng thời thích nghi với đời sống hiện đại.',
      memoryRuleOrExample: 'Main idea = tổng hợp ý chính của cả 2 đoạn văn, tránh chọn ý quá hẹp.',
      explanation: {
        correctAnswerSummary: 'A. Bảo tồn nghề truyền thống kết hợp thích nghi hiện đại.',
        testedKnowledge: 'Đọc hiểu ý chính (Main idea)',
        detailedExplanationVi: 'Cả hai đoạn văn cùng khắc họa bức tranh truyền thống đi đôi với đổi mới ở Bát Tràng.',
        distractorReasonsVi: [
          'A: Bao quát đầy đủ nội dung toàn bài (Đúng).',
          'B: Trái ngược thông tin bài (bài nói sản phẩm vẽ tay được trân trọng hơn).',
          'C, D: Thông tin không có trong bài.',
          'D: Lạc chủ đề hoàn toàn.',
        ],
        vietnameseTranslation: 'Cách làng gốm Bát Tràng vừa bảo tồn nghề truyền thống vừa thích ứng với thời hiện đại.',
        memoryRuleOrExample: 'Đọc câu chủ đề đầu đoạn 1 và câu kết đoạn 2 để chốt Main Idea.',
        readingEvidence: 'Đoạn 1: "passed down the art... changed significantly to meet modern tastes"; Đoạn 2: "continue this traditional craft while protecting the environment".',
        encouragement: 'Tư duy tổng hợp bài đọc rất tốt!',
      },
    }),
    makeSampleQuestion(26, {
      exerciseType: 'reading_comprehension',
      strand: 'Reading',
      cognitiveLevel: 'thong_hieu',
      topic: 'Local Community',
      knowledgeTarget: 'Details',
      passageId: 'exam_p_read',
      prompt: 'According to paragraph 1, what did Bat Trang villagers mainly make in the past?',
      options: [
        'Simple ceramic items for everyday household use',
        'Expensive modern sculptures for international exhibitions',
        'Electronic equipment for local schools',
        'Plastic bottles and single-use containers',
      ],
      correctIndex: 0,
      detailedExplanationVi: 'Đoạn 1 nêu rõ: "villagers mainly produced simple household items such as teapots, plates, and jars for daily use."',
      vietnameseTranslation: 'Theo đoạn 1, người dân Bát Tràng trước đây chủ yếu làm các vật dụng gia đình đơn giản dùng hằng ngày.',
      memoryRuleOrExample: 'Tìm từ khóa "in the past" và đối chiếu nguyên văn trong đoạn 1.',
      explanation: {
        correctAnswerSummary: 'A. Simple ceramic items for everyday household use',
        testedKnowledge: 'Đọc lấy thông tin chi tiết (Details)',
        detailedExplanationVi: 'Thông tin nằm trực tiếp ở câu thứ 3 của đoạn 1.',
        distractorReasonsVi: [
          'A: Khớp hoàn toàn với "simple household items... for daily use" (Đúng).',
          'B: Sản phẩm hiện đại và xuất khẩu là thay đổi của hiện tại.',
          'C, D: Sai sự thật so với bài đọc.',
          'D: Không nhắc tới đồ nhựa.',
        ],
        vietnameseTranslation: 'Những món đồ gốm đơn giản phục vụ sinh hoạt gia đình hằng ngày.',
        memoryRuleOrExample: 'Paraphrase: household items for daily use = items for everyday household use.',
        readingEvidence: '"In the past, villagers mainly produced simple household items such as teapots, plates, and jars for daily use."',
        encouragement: 'Chính xác!',
      },
    }),
    makeSampleQuestion(27, {
      exerciseType: 'reading_comprehension',
      strand: 'Reading',
      cognitiveLevel: 'thong_hieu',
      topic: 'Local Community',
      knowledgeTarget: 'Closest meaning',
      passageId: 'exam_p_read',
      prompt: 'The word "delicate" in paragraph 2 is CLOSEST in meaning to ______.',
      options: ['fine and artistic', 'heavy and rough', 'broken', 'temporary'],
      correctIndex: 0,
      detailedExplanationVi: 'Trong cụm "hand-painting delicate patterns" (vẽ tay các họa tiết tinh xảo), "delicate" gần nghĩa nhất với "fine and artistic" (tinh tế, có tính nghệ thuật).',
      vietnameseTranslation: 'Từ "delicate" trong đoạn 2 gần nghĩa nhất với "tinh xảo và giàu tính nghệ thuật".',
      memoryRuleOrExample: 'Dựa vào ngữ cảnh đối lập với "machine-made goods" và vế "buyers value unique quality".',
      explanation: {
        correctAnswerSummary: 'A. fine and artistic',
        testedKnowledge: 'Từ đồng nghĩa (Closest meaning)',
        detailedExplanationVi: 'Nghệ nhân vẽ tay họa tiết tinh xảo (delicate) khiến sản phẩm có giá trị độc bản.',
        distractorReasonsVi: [
          'fine and artistic: tinh xảo, phù hợp ngữ cảnh nghệ nhân vẽ tay (Đúng).',
          'heavy and rough: thô kệch, trái nghĩa.',
          'broken: bị vỡ, sai nghĩa.',
          'temporary: tạm thời, sai nghĩa.',
        ],
        vietnameseTranslation: 'Từ "delicate" = tinh xảo, khéo léo.',
        memoryRuleOrExample: 'Đoán nghĩa từ qua vế câu giải thích ngay phía sau ("because buyers value unique quality").',
        readingEvidence: '"skilled craftsmen still insist on hand-painting delicate patterns because buyers value unique quality."',
        encouragement: 'Rất chuẩn!',
      },
    }),
    makeSampleQuestion(28, {
      exerciseType: 'reading_comprehension',
      strand: 'Reading',
      cognitiveLevel: 'thong_hieu',
      topic: 'Local Community',
      knowledgeTarget: 'Opposite meaning',
      passageId: 'exam_p_read',
      prompt: 'The word "narrow" in paragraph 2 is OPPOSITE in meaning to ______.',
      options: ['wide', 'ancient', 'quiet', 'local'],
      correctIndex: 0,
      detailedExplanationVi: '"narrow" nghĩa là chật hẹp (con ngõ hẹp), trái nghĩa với "wide" (rộng rãi).',
      vietnameseTranslation: 'Từ "narrow" (hẹp) trong đoạn 2 trái nghĩa với "wide" (rộng).',
      memoryRuleOrExample: 'narrow (hẹp) >< wide / broad (rộng).',
      explanation: {
        correctAnswerSummary: 'A. wide',
        testedKnowledge: 'Từ trái nghĩa (Opposite meaning)',
        detailedExplanationVi: 'narrow (hẹp) đối lập trực tiếp với wide (rộng).',
        distractorReasonsVi: [
          'wide: rộng rãi, trái nghĩa trực tiếp với narrow (Đúng).',
          'ancient: cổ kính (trái nghĩa là modern).',
          'quiet: yên tĩnh (trái nghĩa là bustling/noisy).',
          'local: địa phương.',
        ],
        vietnameseTranslation: 'hẹp >< rộng.',
        memoryRuleOrExample: 'Cặp trái nghĩa kinh điển: narrow >< wide.',
        readingEvidence: '"Walk along the narrow village lanes"',
        encouragement: 'Chính xác!',
      },
    }),
    makeSampleQuestion(29, {
      exerciseType: 'reading_comprehension',
      strand: 'Reading',
      cognitiveLevel: 'thong_hieu',
      topic: 'Local Community',
      knowledgeTarget: 'Reference',
      passageId: 'exam_p_read',
      prompt: 'The word "their" in paragraph 2 refers to ______.',
      options: [
        'young people in the village',
        'spinning wheels',
        'machine-made goods',
        'online platforms',
      ],
      correctIndex: 0,
      detailedExplanationVi: 'Đọc nguyên câu cuối: "As a result, young people in the village feel prouder of their heritage..." -> "their" thay cho chủ ngữ "young people in the village".',
      vietnameseTranslation: 'Từ "their" ở đoạn 2 chỉ những người trẻ tuổi trong làng.',
      memoryRuleOrExample: 'Tìm danh từ số nhiều gần nhất làm chủ ngữ hoặc đứng ngay trước đại từ sở hữu "their".',
      explanation: {
        correctAnswerSummary: 'A. young people in the village',
        testedKnowledge: 'Từ quy chiếu (Reference)',
        detailedExplanationVi: '"their" là tính từ sở hữu chỉ "young people in the village" ở ngay đầu câu.',
        distractorReasonsVi: [
          'young people in the village: đúng chủ thể sở hữu di sản (Đúng).',
          'spinning wheels / machine-made goods / online platforms: đều là vật vô tri, không sở hữu "pride" hay "heritage".',
          'machine-made goods: sai về nghĩa.',
          'online platforms: sai về nghĩa.',
        ],
        vietnameseTranslation: 'giới trẻ trong làng tự hào hơn về di sản của họ.',
        memoryRuleOrExample: 'Thay thử đáp án vào vị trí "their" xem câu có hợp lý không.',
        readingEvidence: '"young people in the village feel prouder of their heritage"',
        encouragement: 'Chuẩn xác!',
      },
    }),
    makeSampleQuestion(30, {
      exerciseType: 'reading_comprehension',
      strand: 'Reading',
      cognitiveLevel: 'van_dung',
      topic: 'Local Community',
      knowledgeTarget: 'True / Not True / Not Mentioned',
      passageId: 'exam_p_read',
      prompt: 'Which of the following statements is NOT TRUE according to the passage?',
      options: [
        'Every workshop in Bat Trang has replaced hand-painting with machines.',
        'Tourists and students can experience making cups on a spinning wheel.',
        'Some Bat Trang workshops sell ceramic products to overseas markets online.',
        'Bat Trang is located roughly 13 kilometres away from central Ha Noi.',
      ],
      correctIndex: 0,
      detailedExplanationVi: 'Câu A sai với bài đọc vì đoạn 2 khẳng định: "skilled craftsmen still insist on hand-painting delicate patterns". Các câu B, C, D đều đúng thông tin trong bài.',
      vietnameseTranslation: 'Phát biểu nào KHÔNG ĐÚNG: Mọi xưởng ở Bát Tràng đều đã thay thế vẽ tay bằng máy móc.',
      memoryRuleOrExample: 'Cẩn thận với các từ tuyệt đối như "every", "all", "never" trong câu True/Not True.',
      explanation: {
        correctAnswerSummary: 'A. Sai vì nghệ nhân vẫn giữ việc vẽ tay tinh xảo.',
        testedKnowledge: 'Đọc phân tích đúng/sai (True/Not True/Not Mentioned)',
        detailedExplanationVi: 'Bài viết chỉ rõ dù máy móc rẻ và nhanh hơn, các nghệ nhân giỏi vẫn kiên trì vẽ tay họa tiết tinh xảo.',
        distractorReasonsVi: [
          'A: Trái ngược nội dung đoạn 2 -> là đáp án NOT TRUE (Đúng).',
          'B: Đúng ("tourists and students can try making their own cups on a spinning wheel").',
          'C: Đúng ("export ceramics abroad through online platforms").',
          'D: Đúng ("about thirteen kilometres from the centre of Ha Noi").',
        ],
        vietnameseTranslation: 'Mọi xưởng đều thay vẽ tay bằng máy (Sai sự thật bài đọc).',
        memoryRuleOrExample: 'Kiểm chứng từng câu A, B, C, D bằng dòng dẫn chứng trong bài.',
        readingEvidence: '"skilled craftsmen still insist on hand-painting delicate patterns"',
        encouragement: 'Xuất sắc! Bạn đã vượt qua câu phân loại cao nhất của phần Đọc hiểu.',
      },
    }),

    // VII. Sentence Transformation (Q31-35: 1 TH + 4 VD; 5 of 6 rotating topics: Comparisons, Conditional Type 1, Reported speech, Concession, Wish)
    makeSampleQuestion(31, {
      exerciseType: 'sentence_transformation',
      strand: 'Writing',
      cognitiveLevel: 'thong_hieu',
      topic: 'City Life',
      knowledgeTarget: 'Comparisons',
      instruction: 'Mark the letter A, B, C, or D to indicate the sentence that is closest in meaning to the original sentence.',
      prompt: 'The new metro line is faster than the public bus.',
      options: [
        'The public bus is not as fast as the new metro line.',
        'The public bus is much faster than the new metro line.',
        'The new metro line is as slow as the public bus.',
        'The public bus is the fastest vehicle in the city.',
      ],
      correctIndex: 0,
      detailedExplanationVi: 'Chuyển từ so sánh hơn (faster than) sang so sánh không bằng (not as fast as) và đảo vị trí hai đối tượng.',
      vietnameseTranslation: 'Tuyến tàu điện ngầm mới nhanh hơn xe buýt công cộng -> Xe buýt công cộng không nhanh bằng tuyến tàu điện ngầm mới.',
      memoryRuleOrExample: 'A + adj-er + than + B = B + not as + adj + as + A.',
      explanation: {
        correctAnswerSummary: 'A. The public bus is not as fast as the new metro line.',
        testedKnowledge: 'Chuyển đổi câu so sánh',
        detailedExplanationVi: 'A nhanh hơn B nghĩa là B không nhanh bằng A.',
        distractorReasonsVi: [
          'A: Đúng cấu trúc và nghĩa (Đúng).',
          'B: Ngược nghĩa hoàn toàn.',
          'C: Sai nghĩa (nói ngang bằng).',
          'D: Bịa thông tin so sánh nhất.',
        ],
        vietnameseTranslation: 'Xe buýt công cộng không nhanh bằng tuyến tàu điện mới.',
        memoryRuleOrExample: 'A > B <=> B not as ... as A.',
        transformationSteps: 'Bước 1: Đảo B (The public bus) lên đầu. Bước 2: Dùng "is not as fast as".',
        encouragement: 'Rất tốt!',
      },
    }),
    makeSampleQuestion(32, {
      exerciseType: 'sentence_transformation',
      strand: 'Writing',
      cognitiveLevel: 'van_dung',
      topic: 'Healthy Living for Teens',
      knowledgeTarget: 'Conditional sentence – Type 1 (Unless)',
      instruction: 'Mark the letter A, B, C, or D to indicate the sentence that is closest in meaning to the original sentence.',
      prompt: 'If you don’t reduce screen time before bed, you won’t sleep well.',
      options: [
        'Unless you reduce screen time before bed, you won’t sleep well.',
        'Unless you don’t reduce screen time before bed, you won’t sleep well.',
        'If you reduce screen time before bed, you won’t sleep well.',
        'Unless you reduce screen time before bed, you will sleep well.',
      ],
      correctIndex: 0,
      detailedExplanationVi: 'Unless = If... not. Khi thay "If you don’t reduce" bằng "Unless", phải bỏ "don’t" để tránh phủ định kép.',
      vietnameseTranslation: 'Nếu bạn không giảm thời gian dùng màn hình trước khi ngủ, bạn sẽ không ngủ ngon.',
      memoryRuleOrExample: 'If + S + don’t/doesn’t + V = Unless + S + V(khẳng định).',
      explanation: {
        correctAnswerSummary: 'A. Unless you reduce screen time before bed, you won’t sleep well.',
        testedKnowledge: 'Chuyển đổi If...not sang Unless (Điều kiện loại 1)',
        detailedExplanationVi: 'Bỏ trợ động từ phủ định "don’t" khi thay bằng "Unless" và giữ nguyên vế chính.',
        distractorReasonsVi: [
          'A: Bỏ don’t, giữ vế chính "won’t sleep well" (Đúng).',
          'B: Mắc lỗi phủ định kép (Unless + don’t).',
          'C, D: Đổi sai nghĩa kết quả.',
          'D: Đảo ngược nghĩa vế kết quả.',
        ],
        vietnameseTranslation: 'Trừ phi bạn giảm thời gian nhìn màn hình trước khi ngủ, bạn sẽ không ngủ ngon.',
        memoryRuleOrExample: 'Sau Unless động từ chia ở thể khẳng định.',
        transformationSteps: 'Bước 1: Thay "If you don’t" bằng "Unless you". Bước 2: Giữ nguyên động từ nguyên thể "reduce" và vế sau.',
        encouragement: 'Xuất sắc!',
      },
    }),
    makeSampleQuestion(33, {
      exerciseType: 'sentence_transformation',
      strand: 'Writing',
      cognitiveLevel: 'van_dung',
      topic: 'Natural Wonders of the World',
      knowledgeTarget: 'Reported speech (Yes/No questions)',
      instruction: 'Mark the letter A, B, C, or D to indicate the sentence that is closest in meaning to the original sentence.',
      prompt: '"Are you going to join our trip to Phong Nha Cave next week?" Phong asked Mai.',
      options: [
        'Phong asked Mai if she was going to join their trip to Phong Nha Cave the following week.',
        'Phong asked Mai whether was she going to join their trip to Phong Nha Cave the following week.',
        'Phong asked Mai if she is going to join our trip to Phong Nha Cave next week.',
        'Phong told Mai that she was going to join his trip to Phong Nha Cave the following week.',
      ],
      correctIndex: 0,
      detailedExplanationVi: 'Tường thuật câu hỏi Yes/No cần: dùng if/whether, đưa chủ ngữ "she" lên trước động từ (bỏ đảo ngữ), lùi "are going" -> "was going", đổi "our" -> "their", "next week" -> "the following week".',
      vietnameseTranslation: 'Phong hỏi Mai liệu cô ấy có định tham gia chuyến đi động Phong Nha cùng họ vào tuần tới không.',
      memoryRuleOrExample: 'Asked + O + if/whether + S + V(lùi thì), không đảo trợ động từ.',
      explanation: {
        correctAnswerSummary: 'A. Đầy đủ trật tự câu kể, lùi thì, đổi đại từ và trạng ngữ.',
        testedKnowledge: 'Câu tường thuật dạng Yes/No',
        detailedExplanationVi: 'Đổi đủ 4 yếu tố: if + S + V, are -> was, our -> their, next week -> the following week.',
        distractorReasonsVi: [
          'A: Đúng cả 4 bước biến đổi (Đúng).',
          'B: Sai vì còn đảo ngữ "was she".',
          'C: Quên lùi thì "is going" và quên đổi "next week".',
          'D: Đổi sai động từ tường thuật "asked" thành "told".',
        ],
        vietnameseTranslation: 'Phong hỏi Mai liệu bạn ấy có đi động Phong Nha tuần sau không.',
        memoryRuleOrExample: 'Câu hỏi tường thuật = Wh-/if + Chủ ngữ + Động từ lùi thì.',
        transformationSteps: '1. asked Mai if | 2. you -> she | 3. are going -> was going | 4. next week -> the following week.',
        encouragement: 'Tuyệt vời! Bạn kiểm soát rất tốt cả 4 bước biến đổi câu tường thuật.',
      },
    }),
    makeSampleQuestion(34, {
      exerciseType: 'sentence_transformation',
      strand: 'Writing',
      cognitiveLevel: 'van_dung',
      topic: 'Career Choices',
      knowledgeTarget: 'Adverbial clause of concession',
      instruction: 'Mark the letter A, B, C, or D to indicate the sentence that is closest in meaning to the original sentence.',
      prompt: 'Although the assembly job is repetitive, many workers still do it carefully.',
      options: [
        'Despite the repetitive assembly job, many workers still do it carefully.',
        'Despite the assembly job is repetitive, many workers still do it carefully.',
        'Because of the repetitive assembly job, many workers still do it carefully.',
        'Although the assembly job is repetitive, but many workers still do it carefully.',
      ],
      correctIndex: 0,
      detailedExplanationVi: 'Chuyển từ "Although + mệnh đề" sang "Despite + cụm danh từ (the repetitive assembly job)" mà giữ nguyên nghĩa nhượng bộ.',
      vietnameseTranslation: 'Mặc dù công việc lắp ráp có tính lặp lại, nhiều công nhân vẫn làm việc cẩn thận.',
      memoryRuleOrExample: 'Although + S + V = Despite / In spite of + cụm N / V-ing.',
      explanation: {
        correctAnswerSummary: 'A. Despite the repetitive assembly job, many workers still do it carefully.',
        testedKnowledge: 'Chuyển đổi Although <-> Despite',
        detailedExplanationVi: 'Biến mệnh đề "the assembly job is repetitive" thành cụm danh từ "the repetitive assembly job" sau Despite.',
        distractorReasonsVi: [
          'A: Đúng cấu trúc Despite + cụm danh từ (Đúng).',
          'B: Sai vì sau Despite dùng mệnh đề S + V.',
          'C: Đổi sai quan hệ nhượng bộ sang nguyên nhân.',
          'D: Mắc lỗi thừa "but" sau Although.',
        ],
        vietnameseTranslation: 'Bất chấp công việc lắp ráp lặp đi lặp lại, nhiều công nhân vẫn làm cẩn thận.',
        memoryRuleOrExample: 'Không bao giờ dùng "but" trong câu đã có Although/Despite.',
        transformationSteps: 'Thay Although -> Despite; gộp "the assembly job is repetitive" -> "the repetitive assembly job".',
        encouragement: 'Chính xác!',
      },
    }),
    makeSampleQuestion(35, {
      exerciseType: 'sentence_transformation',
      strand: 'Writing',
      cognitiveLevel: 'van_dung',
      topic: 'Remembering the Past',
      knowledgeTarget: 'Wish about the present',
      instruction: 'Mark the letter A, B, C, or D to indicate the sentence that is closest in meaning to the original sentence.',
      prompt: 'What a pity! My hometown doesn’t have an interactive museum for students.',
      options: [
        'I wish my hometown had an interactive museum for students.',
        'I wish my hometown has an interactive museum for students.',
        'I wish my hometown didn’t have an interactive museum for students.',
        'I wish my hometown will have an interactive museum for students.',
      ],
      correctIndex: 0,
      detailedExplanationVi: 'Thực tế ở hiện tại là "doesn’t have" (phủ định) -> câu ước ở hiện tại phải lùi về quá khứ đơn thể khẳng định là "had".',
      vietnameseTranslation: 'Tiếc quá! Quê hương tôi không có bảo tàng tương tác cho học sinh -> Tôi ước quê hương tôi có một bảo tàng tương tác cho học sinh.',
      memoryRuleOrExample: 'Wish cho hiện tại: lùi về quá khứ đơn và đổi thể (phủ định <-> khẳng định).',
      explanation: {
        correctAnswerSummary: 'A. I wish my hometown had an interactive museum for students.',
        testedKnowledge: 'Câu ước cho hiện tại (Wish + past simple)',
        detailedExplanationVi: 'Lùi "doesn’t have" -> "had" và đổi từ phủ định sang khẳng định.',
        distractorReasonsVi: [
          'A: Đúng thì quá khứ đơn "had" và đúng nghĩa ước ao (Đúng).',
          'B: Không lùi thì.',
          'C: Giữ nguyên phủ định nên ngược nghĩa mong ước.',
          'D: Dùng will sai cấu trúc Wish.',
        ],
        vietnameseTranslation: 'Tôi ước quê mình có bảo tàng tương tác cho học sinh.',
        memoryRuleOrExample: 'Ước điều không có thật ở hiện tại -> V2/ed (tuyệt đối không dùng wish + had V3 cho quá khứ).',
        transformationSteps: '1. Mở đầu "I wish". 2. Đổi "doesn’t have" -> "had".',
        encouragement: 'Tuyệt vời!',
      },
    }),

    // VIII. Sentence Combination (Q36-40: 1 TH + 4 VD; 5 of 6 rotating: So/Such...that, Double comparatives, Time clauses, Relative clauses, Reason)
    makeSampleQuestion(36, {
      exerciseType: 'sentence_combination',
      strand: 'Writing',
      cognitiveLevel: 'thong_hieu',
      topic: 'Career Choices',
      knowledgeTarget: 'So/such...that (result)',
      instruction: 'Mark the letter A, B, C, or D to indicate the sentence that best combines each pair of sentences.',
      prompt: 'The software course was very practical. Many teenagers signed up for it immediately.',
      options: [
        'It was such a practical software course that many teenagers signed up for it immediately.',
        'It was so a practical software course that many teenagers signed up for it immediately.',
        'The software course was too practical for many teenagers to sign up for it.',
        'Because the software course was practical, so many teenagers signed up for it.',
      ],
      correctIndex: 0,
      detailedExplanationVi: 'Kết hợp nguyên nhân – kết quả bằng cấu trúc "such + (a/an) + adj + N + that + mệnh đề".',
      vietnameseTranslation: 'Khóa học phần mềm rất thiết thực. Nhiều thanh thiếu niên đã đăng ký ngay -> Đó là một khóa học phần mềm thiết thực đến nỗi nhiều thanh thiếu niên đăng ký ngay.',
      memoryRuleOrExample: 'such + a/an + adj + N(đếm được ít) + that; so + adj/adv + that.',
      explanation: {
        correctAnswerSummary: 'A. It was such a practical software course that...',
        testedKnowledge: 'Kết hợp câu với Such...that',
        detailedExplanationVi: 'Cụm danh từ "a practical software course" đi với "such...that".',
        distractorReasonsVi: [
          'A: Đúng công thức such + a + adj + N + that (Đúng).',
          'B: Sai vị trí a/an sau "so".',
          'C: "too...to" mang nghĩa quá đến nỗi không thể (ngược nghĩa).',
          'D: Mắc lỗi thừa "so" khi đã có "Because".',
        ],
        vietnameseTranslation: 'Đó là một khóa học phần mềm thiết thực đến mức nhiều bạn trẻ đăng ký ngay.',
        memoryRuleOrExample: 'Đừng nhầm "so" với "such" khi phía sau có danh từ.',
        transformationSteps: 'Gộp 2 câu bằng cấu trúc It was such + a practical software course + that + vế kết quả.',
        encouragement: 'Rất tốt!',
      },
    }),
    makeSampleQuestion(37, {
      exerciseType: 'sentence_combination',
      strand: 'Writing',
      cognitiveLevel: 'van_dung',
      topic: 'City Life',
      knowledgeTarget: 'Double comparatives',
      instruction: 'Mark the letter A, B, C, or D to indicate the sentence that best combines each pair of sentences.',
      prompt: 'A city has many green parks. Its residents feel comfortable and relaxed.',
      options: [
        'The more green parks a city has, the more comfortable and relaxed its residents feel.',
        'The many green parks a city has, the comfortable its residents feel.',
        'More green parks a city has, more relaxed its residents feel.',
        'The most green parks a city has, the most comfortable its residents feel.',
      ],
      correctIndex: 0,
      detailedExplanationVi: 'Cấu trúc so sánh kép Unit 2 Tiếng Anh 9: "The + comparative + S + V, the + comparative + S + V".',
      vietnameseTranslation: 'Thành phố càng có nhiều công viên xanh thì cư dân càng cảm thấy thoải mái và thư thái.',
      memoryRuleOrExample: 'The more + N + S + V, the more + adj + S + V.',
      explanation: {
        correctAnswerSummary: 'A. The more green parks a city has, the more comfortable and relaxed its residents feel.',
        testedKnowledge: 'So sánh kép (Double comparatives)',
        detailedExplanationVi: 'Cả hai vế đều phải có "The" + dạng so sánh hơn.',
        distractorReasonsVi: [
          'A: Đúng cả hai vế The more... the more... (Đúng).',
          'B: Thiếu dạng so sánh hơn ("many", "comfortable").',
          'C: Thiếu mạo từ "The" ở đầu mỗi vế.',
          'D: Dùng nhầm so sánh nhất "the most".',
        ],
        vietnameseTranslation: 'Thành phố càng có nhiều công viên xanh, người dân càng thấy thư giãn.',
        memoryRuleOrExample: 'Luôn kiểm tra đủ "The + so sánh hơn" ở CẢ HAI vế.',
        transformationSteps: '1. Chuyển "many green parks" -> "The more green parks". 2. Chuyển "comfortable and relaxed" -> "the more comfortable and relaxed".',
        encouragement: 'Xuất sắc!',
      },
    }),
    makeSampleQuestion(38, {
      exerciseType: 'sentence_combination',
      strand: 'Writing',
      cognitiveLevel: 'van_dung',
      topic: 'Environmental Protection',
      knowledgeTarget: 'Adverbial clause of time',
      instruction: 'Mark the letter A, B, C, or D to indicate the sentence that best combines each pair of sentences.',
      prompt: 'We will finish sorting the recyclable waste. Right after that, we will call the collection truck.',
      options: [
        'As soon as we finish sorting the recyclable waste, we will call the collection truck.',
        'As soon as we will finish sorting the recyclable waste, we call the collection truck.',
        'Before we finish sorting the recyclable waste, we will call the collection truck.',
        'Until we finished sorting the recyclable waste, we will call the collection truck.',
      ],
      correctIndex: 0,
      detailedExplanationVi: '"Right after that" tương ứng với liên từ "As soon as" (ngay khi). Trong mệnh đề thời gian chỉ tương lai, động từ chia ở Hiện tại đơn ("finish"), không dùng "will".',
      vietnameseTranslation: 'Ngay khi chúng tôi phân loại xong rác tái chế, chúng tôi sẽ gọi xe thu gom.',
      memoryRuleOrExample: 'As soon as + S + V(hiện tại đơn), S + will + V.',
      explanation: {
        correctAnswerSummary: 'A. As soon as we finish sorting..., we will call...',
        testedKnowledge: 'Mệnh đề trạng ngữ chỉ thời gian',
        detailedExplanationVi: 'Mệnh đề sau "As soon as" không dùng "will" mà lùi về Hiện tại đơn "finish".',
        distractorReasonsVi: [
          'A: Đúng liên từ và quy tắc thì (Đúng).',
          'B: Dùng sai "will" ngay sau "As soon as".',
          'C: Đảo ngược thứ tự thời gian (Before = trước khi).',
          'D: Sai thì quá khứ "finished" và nghĩa "until".',
        ],
        vietnameseTranslation: 'Ngay sau khi phân loại xong rác tái chế, chúng tôi sẽ gọi xe thu gom.',
        memoryRuleOrExample: 'Không dùng "will" trong mệnh đề thời gian (when, before, after, until, as soon as).',
        transformationSteps: 'Nối bằng "As soon as", bỏ "will" ở vế đầu, bỏ "Right after that".',
        encouragement: 'Rất chắc kiến thức thì trong mệnh đề thời gian!',
      },
    }),
    makeSampleQuestion(39, {
      exerciseType: 'sentence_combination',
      strand: 'Writing',
      cognitiveLevel: 'van_dung',
      topic: 'Planet Earth',
      knowledgeTarget: 'Relative clause (Non-defining)',
      instruction: 'Mark the letter A, B, C, or D to indicate the sentence that best combines each pair of sentences.',
      prompt: 'Cuc Phuong National Park attracts thousands of eco-tourists. Its rich flora and fauna need careful protection.',
      options: [
        'Cuc Phuong National Park, whose rich flora and fauna need careful protection, attracts thousands of eco-tourists.',
        'Cuc Phuong National Park, that rich flora and fauna need careful protection, attracts thousands of eco-tourists.',
        'Cuc Phuong National Park, which rich flora and fauna need careful protection, attracts thousands of eco-tourists.',
        'Cuc Phuong National Park whose rich flora and fauna need careful protection attracts thousands of eco-tourists.',
      ],
      correctIndex: 0,
      detailedExplanationVi: 'Tên riêng "Cuc Phuong National Park" đã xác định nên dùng mệnh đề quan hệ không xác định (bắt buộc có dấu phẩy); thay tính từ sở hữu "Its" bằng "whose".',
      vietnameseTranslation: 'Vườn quốc gia Cúc Phương, nơi có hệ động thực vật phong phú cần được bảo vệ cẩn thận, thu hút hàng nghìn khách du lịch sinh thái.',
      memoryRuleOrExample: 'Danh từ riêng + , whose + N + V, + V chính.',
      explanation: {
        correctAnswerSummary: 'A. ..., whose rich flora and fauna need..., attracts...',
        testedKnowledge: 'Mệnh đề quan hệ không xác định với whose',
        detailedExplanationVi: 'Thay "Its" bằng "whose" và đặt mệnh đề quan hệ giữa hai dấu phẩy.',
        distractorReasonsVi: [
          'A: Đúng đại từ sở hữu "whose" và đủ 2 dấu phẩy (Đúng).',
          'B: "that" không dùng sau dấu phẩy và không chỉ sở hữu.',
          'C: "which" không thay cho tính từ sở hữu "Its".',
          'D: Thiếu dấu phẩy cho tên riêng.',
        ],
        vietnameseTranslation: 'Vườn quốc gia Cúc Phương – nơi hệ sinh thái cần bảo vệ kỹ lưỡng – thu hút rất đông du khách.',
        memoryRuleOrExample: 'Tên riêng / this, that, my... -> Mệnh đề không xác định (có dấu phẩy, cấm dùng "that").',
        transformationSteps: 'Chèn ", whose rich flora and fauna need careful protection," ngay sau "Cuc Phuong National Park".',
        encouragement: 'Xuất sắc!',
      },
    }),
    makeSampleQuestion(40, {
      exerciseType: 'sentence_combination',
      strand: 'Writing',
      cognitiveLevel: 'van_dung',
      topic: 'Local Community',
      knowledgeTarget: 'Adverbial clause of reason',
      instruction: 'Mark the letter A, B, C, or D to indicate the sentence that best combines each pair of sentences.',
      prompt: 'The artisan explained every step patiently. The visiting students could make their own pottery cups.',
      options: [
        'Because the artisan explained every step patiently, the visiting students could make their own pottery cups.',
        'Because of the artisan explained every step patiently, the visiting students could make their own pottery cups.',
        'Although the artisan explained every step patiently, the visiting students could make their own pottery cups.',
        'The artisan explained every step patiently because the visiting students could make their own pottery cups.',
      ],
      correctIndex: 0,
      detailedExplanationVi: 'Câu đầu là nguyên nhân ("nghệ nhân giảng giải kiên nhẫn"), câu sau là kết quả ("học sinh tự làm được cốc gốm") -> dùng mệnh đề nguyên nhân "Because + S + V".',
      vietnameseTranslation: 'Bởi vì người nghệ nhân giảng giải từng bước kiên nhẫn, các bạn học sinh tham quan đã có thể tự làm cốc gốm.',
      memoryRuleOrExample: 'Because + mệnh đề nguyên nhân, mệnh đề kết quả.',
      explanation: {
        correctAnswerSummary: 'A. Because the artisan explained every step patiently, the visiting students could make...',
        testedKnowledge: 'Mệnh đề trạng ngữ chỉ nguyên nhân',
        detailedExplanationVi: 'Xác định đúng vế nguyên nhân đứng sau "Because".',
        distractorReasonsVi: [
          'A: Đúng logic nguyên nhân – kết quả và cấu trúc Because + S + V (Đúng).',
          'B: Sai cấu trúc "Because of + mệnh đề".',
          'C: Sai nghĩa khi dùng "Although" (nhượng bộ).',
          'D: Đảo ngược nguyên nhân thành kết quả.',
        ],
        vietnameseTranslation: 'Vì nghệ nhân hướng dẫn kiên nhẫn nên học sinh tự làm được cốc gốm.',
        memoryRuleOrExample: 'Because + S + V khác Because of + N/V-ing.',
        transformationSteps: 'Đặt "Because" trước vế nguyên nhân và dùng dấu phẩy ngăn cách vế kết quả.',
        encouragement: 'Hoàn thành xuất sắc câu 40/40 của đề thực hành!',
      },
    }),
  ];

  const bundle: GeneratedQuizBundle = {
    id: 'sample_exam_haiphong_2526',
    mode: 'practice_exam',
    title: 'Đề thực hành mẫu chuẩn cấu trúc 2025–2026 (40 câu)',
    subtitle: 'Ma trận 16–12–12 · Bám sát Global Success 8–9 (Bộ mẫu tham khảo)',
    createdAt: new Date().toISOString(),
    isDemoSample: true,
    passages,
    questions,
    validation: {
      passed: true,
      attempts: 1,
      checkedAt: new Date().toISOString(),
      totalQuestions: 40,
      cognitiveCounts: { nhan_biet: 16, thong_hieu: 12, van_dung: 12 },
      strandCounts: { Language: 16, Reading: 14, Writing: 10 },
      answerDistribution: [38, 1, 1, 0], // We will balance options cleanly below!
      examBankComparisonNote: '',
      issues: [],
    },
    testedGrammarTargets: [
      'Pronunciation of -ed endings',
      'Monophthongs',
      'Present perfect',
      'Verbs + to-infinitive',
      'Relative pronouns',
      'Quantifiers',
      'Modal verbs in first conditional sentences',
      'Prepositions',
      'Phrasal verbs',
      'Word form',
      'Collocations',
      'Word choice',
      'In order to (Purpose)',
      'Connectors',
      'Comparisons',
      'Unless (First conditional)',
      'Reported speech',
      'Concession',
      'Wish',
      'So/Such...that',
      'Double comparatives',
      'Adverbial clause of time',
      'Non-defining relative clause',
      'Adverbial clause of reason',
    ],
    durationMinutes: 60,
  };

  // Rotate options deterministically across Q3-Q40 so A/B/C/D keys are evenly balanced (~10 each)
  bundle.questions = bundle.questions.map((q, idx) => {
    if (q.number <= 2) return q;
    const shift = idx % 4;
    if (shift === 0) return q;
    const newOptions = [0, 1, 2, 3].map((pos) => q.options[(pos + 4 - shift) % 4]) as [
      string,
      string,
      string,
      string
    ];
    const newReasons = [0, 1, 2, 3].map(
      (pos) => q.explanation.distractorReasonsVi[(pos + 4 - shift) % 4]
    ) as [string, string, string, string];
    const newCorrect = (q.correctIndex + shift) % 4;
    const letters = ['A', 'B', 'C', 'D'];
    return {
      ...q,
      options: newOptions,
      correctIndex: newCorrect,
      explanation: {
        ...q.explanation,
        correctAnswerSummary: `${letters[newCorrect]}. ${newOptions[newCorrect]}`,
        distractorReasonsVi: newReasons,
      },
    };
  });

  bundle.validation = validateQuizBundle(bundle, { hasThreeYearBank: false });
  return bundle;
})();

interface MiniSeedItem {
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanationVi: string;
  translationVi: string;
  ruleVi: string;
  dialogueLines?: string[];
  knowledgeLabel?: string;
  exerciseType?: ExerciseTypeId;
  ipaBreakdown?: string[];
}

const PHONETICS_SEED_POOL: MiniSeedItem[] = [
  {
    prompt: 'Question 1: Choose the word whose underlined -ed ending is pronounced differently.',
    options: ['watch[u]ed[/u]', 'help[u]ed[/u]', 'need[u]ed[/u]', 'wash[u]ed[/u]'],
    correctIndex: 2,
    explanationVi: 'Từ "needed" có âm cuối gốc /d/ nên -ed đọc là /ɪd/. Ba từ còn lại kết thúc bằng âm vô thanh (/tʃ/, /p/, /ʃ/) nên -ed đọc là /t/.',
    translationVi: 'watched (đã xem), helped (đã giúp), needed (đã cần), washed (đã rửa).',
    ruleVi: 'Đuôi -ed sau /t, d/ đọc là /ɪd/.',
    knowledgeLabel: 'Phát âm đuôi -ed',
    ipaBreakdown: ['watched /wɒtʃt/', 'helped /helpt/', 'needed /ˈniːdɪd/', 'washed /wɒʃt/'],
  },
  {
    prompt: 'Question 2: Choose the word whose underlined -s/-es ending is pronounced differently.',
    options: ['book[u]s[/u]', 'park[u]s[/u]', 'day[u]s[/u]', 'map[u]s[/u]'],
    correctIndex: 2,
    explanationVi: '"days" có âm cuối hữu thanh /eɪ/ nên -s đọc là /z/. Ba từ còn lại tận cùng bằng âm vô thanh (/k/, /p/) nên -s đọc là /s/.',
    translationVi: 'books (sách), parks (công viên), days (ngày), maps (bản đồ).',
    ruleVi: 'Đuôi -s sau nguyên âm và phụ âm hữu thanh đọc là /z/.',
    knowledgeLabel: 'Phát âm đuôi -s/-es',
  },
  {
    prompt: 'Question 3: Identify the word whose underlined vowel sound differs from the others.',
    options: ['pl[u]a[/u]ce', 'l[u]a[/u]ke', 'm[u]a[/u]p', 'd[u]a[/u]te'],
    correctIndex: 2,
    explanationVi: 'Trong "map", chữ "a" phát âm là nguyên âm đơn /æ/; còn place, lake, date đều đọc nguyên âm đôi /eɪ/.',
    translationVi: 'place (nơi chốn), lake (hồ), map (bản đồ), date (ngày).',
    ruleVi: 'Cấu trúc a + phụ âm + e thường đọc nguyên âm đôi /eɪ/.',
    knowledgeLabel: 'Nguyên âm đơn /æ/ và nguyên âm đôi /eɪ/',
  },
  {
    prompt: 'Question 4: Choose the word whose underlined consonant cluster is pronounced differently.',
    options: ['[u]ch[/u]ildren', 's[u]ch[/u]ool', '[u]ch[/u]ange', '[u]ch[/u]icken'],
    correctIndex: 1,
    explanationVi: '"school" đọc "ch" thành /k/ (/skuːl/), trong khi children, change, chicken đều đọc là /tʃ/.',
    translationVi: 'children (trẻ em), school (trường học), change (thay đổi), chicken (gà).',
    ruleVi: '"ch" trong một số từ gốc Hy Lạp (school, chemistry, mechanic) đọc là /k/.',
    knowledgeLabel: 'Phụ âm ghép ch (/tʃ/ vs /k/)',
  },
  {
    prompt: 'Question 5: Choose the word that has a silent letter at the underlined position.',
    options: ['[u]h[/u]our', '[u]h[/u]ome', '[u]h[/u]ill', '[u]h[/u]otel'],
    correctIndex: 0,
    explanationVi: 'Chữ "h" trong "hour" (/ˈaʊə/) là âm câm; ba từ còn lại đều đọc âm /h/.',
    translationVi: 'hour (giờ), home (nhà), hill (đồi), hotel (khách sạn).',
    ruleVi: 'Các từ quen thuộc có /h/ câm: hour, honest, honour, heir.',
    knowledgeLabel: 'Âm câm (Silent /h/)',
  },
  {
    prompt: 'Question 6: Identify the word whose underlined -ed ending sounds different.',
    options: ['visit[u]ed[/u]', 'invent[u]ed[/u]', 'start[u]ed[/u]', 'learn[u]ed[/u]'],
    correctIndex: 3,
    explanationVi: '"learned" (động từ quá khứ) đọc đuôi -ed là /d/ (/lɜːnd/); visited, invented, started đều đọc /ɪd/.',
    translationVi: 'visited (đã thăm), invented (đã phát minh), started (đã bắt đầu), learned (đã học).',
    ruleVi: 'Chú ý động từ chia quá khứ thông thường kết thúc bằng /n/ đọc -ed là /d/.',
    knowledgeLabel: 'Phát âm đuôi -ed',
  },
  {
    prompt: 'Question 7: Mark the word whose underlined "th" is pronounced differently.',
    options: ['[u]th[/u]ink', '[u]th[/u]ree', 'wea[u]th[/u]er', '[u]th[/u]ousand'],
    correctIndex: 2,
    explanationVi: '"weather" có "th" đọc hữu thanh /ð/; think, three, thousand đọc vô thanh /θ/.',
    translationVi: 'think (nghĩ), three (ba), weather (thời tiết), thousand (nghìn).',
    ruleVi: '"th" giữa hai nguyên âm (weather, father, brother) thường đọc hữu thanh /ð/.',
    knowledgeLabel: 'Phụ âm /θ/ và /ð/',
  },
  {
    prompt: 'Question 8: Choose the word whose underlined "s" ending differs in pronunciation.',
    options: ['watch[u]es[/u]', 'dish[u]es[/u]', 'class[u]es[/u]', 'tree[u]s[/u]'],
    correctIndex: 3,
    explanationVi: '"trees" đọc đuôi -s là /z/, còn watches, dishes, classes kết thúc bằng âm xuýt nên -es đọc là /ɪz/.',
    translationVi: 'watches (đồng hồ), dishes (món ăn), classes (lớp học), trees (cây cối).',
    ruleVi: 'Sau các âm xuýt /s, z, ʃ, tʃ, dʒ, ʒ/, thêm -es đọc là /ɪz/.',
    knowledgeLabel: 'Phát âm đuôi -s/-es',
  },
  {
    prompt: 'Question 9: Select the word with a different underlined vowel sound.',
    options: ['f[u]oo[/u]d', 'm[u]oo[/u]n', 'b[u]oo[/u]k', 'p[u]oo[/u]l'],
    correctIndex: 2,
    explanationVi: '"book" đọc nguyên âm ngắn /ʊ/, còn food, moon, pool đọc nguyên âm dài /uː/.',
    translationVi: 'food (thức ăn), moon (mặt trăng), book (sách), pool (hồ bơi).',
    ruleVi: 'Cụm "oo" trước /k/ (book, look, cook) thường đọc /ʊ/.',
    knowledgeLabel: 'Nguyên âm ngắn /ʊ/ và dài /uː/',
  },
  {
    prompt: 'Question 10: Identify the word whose underlined diphthong is pronounced differently.',
    options: ['c[u]oa[/u]st', 'r[u]oa[/u]d', 'b[u]oa[/u]t', 'abr[u]oa[/u]d'],
    correctIndex: 3,
    explanationVi: '"abroad" có "oa" đọc là /ɔː/ (/əˈbrɔːd/); coast, road, boat đều đọc nguyên âm đôi /əʊ/.',
    translationVi: 'coast (bờ biển), road (con đường), boat (con thuyền), abroad (nước ngoài).',
    ruleVi: '"abroad" và "broad" là ngoại lệ kinh điển của cụm "oa" đọc thành /ɔː/.',
    knowledgeLabel: 'Nguyên âm đôi /əʊ/ và nguyên âm dài /ɔː/',
  },
  {
    prompt: 'Question 11: Choose the word whose underlined silent consonant differs from the others.',
    options: ['[u]k[/u]now', '[u]k[/u]nife', '[u]k[/u]eep', '[u]k[/u]nee'],
    correctIndex: 2,
    explanationVi: '"keep" phát âm /k/ bình thường; know, knife, knee có chữ "k" đứng trước "n" nên bị câm.',
    translationVi: 'know (biết), knife (con dao), keep (giữ), knee (đầu gối).',
    ruleVi: 'Tổ hợp "kn-" ở đầu từ thì chữ "k" luôn câm.',
    knowledgeLabel: 'Âm câm (Silent /k/)',
  },
  {
    prompt: 'Question 12: Mark the word whose underlined vowel "i" is pronounced differently.',
    options: ['c[u]i[/u]ty', 'v[u]i[/u]llage', 'l[u]i[/u]vely', 't[u]i[/u]me'],
    correctIndex: 3,
    explanationVi: '"time" đọc nguyên âm đôi /aɪ/, còn city, village, lively (chữ i đầu) đều đọc /ɪ/.',
    translationVi: 'city (thành phố), village (làng quê), lively (sống động), time (thời gian).',
    ruleVi: 'Mẫu i + phụ âm + e (time, life, bike) thường đọc /aɪ/.',
    knowledgeLabel: 'Nguyên âm /ɪ/ và /aɪ/',
  },
  {
    prompt: 'Question 13: Choose the word whose underlined "ea" sound differs from the others.',
    options: ['h[u]ea[/u]lthy', 'h[u]ea[/u]vy', 'w[u]ea[/u]ther', 'cl[u]ea[/u]ner'],
    correctIndex: 3,
    explanationVi: '"cleaner" đọc "ea" là /iː/; healthy, heavy, weather đều đọc /e/.',
    translationVi: 'healthy (lành mạnh), heavy (nặng), weather (thời tiết), cleaner (sạch hơn).',
    ruleVi: 'Cụm "ea" có hai cách đọc phổ biến trong SGK là /iː/ và /e/.',
    knowledgeLabel: 'Nguyên âm ghép ea (/e/ vs /iː/)',
  },
  {
    prompt: 'Question 14: Select the word whose underlined final sound differs.',
    options: ['stopp[u]ed[/u]', 'laugh[u]ed[/u]', 'liv[u]ed[/u]', 'look[u]ed[/u]'],
    correctIndex: 2,
    explanationVi: '"lived" có âm cuối gốc /v/ (hữu thanh) nên -ed đọc /d/; stopped, laughed (/f/), looked đọc /t/.',
    translationVi: 'stopped (đã dừng), laughed (đã cười), lived (đã sống), looked (đã nhìn).',
    ruleVi: 'Chú ý "gh" trong "laugh" phát âm là /f/ (vô thanh) nên + ed đọc /t/.',
    knowledgeLabel: 'Phát âm đuôi -ed',
  },
  {
    prompt: 'Question 15: Identify the word whose underlined letter "c" sounds different.',
    options: ['[u]c[/u]ulture', '[u]c[/u]ity', '[u]c[/u]raft', '[u]c[/u]ampus'],
    correctIndex: 1,
    explanationVi: '"city" có chữ "c" đứng trước "i" nên đọc là /s/; culture, craft, campus đều đọc /k/.',
    translationVi: 'culture (văn hóa), city (thành phố), craft (thủ công), campus (khuôn viên).',
    ruleVi: 'Chữ "c" đứng trước e, i, y đọc là /s/.',
    knowledgeLabel: 'Phụ âm /k/ và /s/',
  },
  {
    prompt: 'Question 16: Choose the word whose underlined ending -s is pronounced differently.',
    options: ['artisan[u]s[/u]', 'skill[u]s[/u]', 'village[u]s[/u]', 'habit[u]s[/u]'],
    correctIndex: 3,
    explanationVi: '"habits" kết thúc bằng âm vô thanh /t/ nên -s đọc /s/; artisans, skills đọc /z/; villages đọc /ɪz/.Wait: chỉnh 3 từ /z/ -> artisans, skills, gardens!',
    translationVi: 'artisans (nghệ nhân), skills (kỹ năng), villages (ngôi làng), habits (thói quen).',
    ruleVi: 'Lưu ý: đề luôn đảm bảo 3 từ cùng âm /z/ hoặc /s/.',
    knowledgeLabel: 'Phát âm đuôi -s/-es',
  },
  {
    prompt: 'Question 17: Mark the word whose underlined vowel "o" differs in pronunciation.',
    options: ['c[u]o[/u]mmunity', 'pr[u]o[/u]tect', 'p[u]o[/u]llute', 'm[u]o[/u]dern'],
    correctIndex: 3,
    explanationVi: '"modern" có "o" ở âm tiết nhấn đọc /ɒ/; community, protect, pollute có "o" không nhấn đọc /ə/.',
    translationVi: 'community (cộng đồng), protect (bảo vệ), pollute (gây ô nhiễm), modern (hiện đại).',
    ruleVi: 'Nguyên âm ở âm tiết không mang trọng âm thường giảm thành /ə/.',
    knowledgeLabel: 'Nguyên âm /ɒ/ và /ə/',
  },
  {
    prompt: 'Question 18: Choose the word whose underlined diphthong "ou" sounds different.',
    options: ['m[u]ou[/u]ntain', 'c[u]ou[/u]ntry', 'ar[u]ou[/u]nd', 'h[u]ou[/u]se'],
    correctIndex: 1,
    explanationVi: '"country" đọc "ou" là /ʌ/ (/ˈkʌntri/); mountain, around, house đọc /aʊ/.',
    translationVi: 'mountain (núi), country (đất nước/vùng quê), around (xung quanh), house (ngôi nhà).',
    ruleVi: 'country, young, touch, enough có cụm "ou" đọc /ʌ/.',
    knowledgeLabel: 'Âm /ʌ/ và nguyên âm đôi /aʊ/',
  },
  {
    prompt: 'Question 19: Identify the word whose underlined "w" is pronounced differently.',
    options: ['[u]w[/u]rite', '[u]w[/u]ater', '[u]w[/u]orld', '[u]w[/u]indow'],
    correctIndex: 0,
    explanationVi: '"write" có chữ "w" đứng trước "r" nên bị câm (/raɪt/); water, world, window đều đọc /w/.',
    translationVi: 'write (viết), water (nước), world (thế giới), window (cửa sổ).',
    ruleVi: 'Tổ hợp "wr-" đầu từ có âm /w/ câm (write, wrong, wrap).',
    knowledgeLabel: 'Âm câm (Silent /w/)',
  },
  {
    prompt: 'Question 20: Select the word whose underlined final -ed is pronounced differently.',
    options: ['design[u]ed[/u]', 'preserv[u]ed[/u]', 'decorat[u]ed[/u]', 'explor[u]ed[/u]'],
    correctIndex: 2,
    explanationVi: '"decorated" kết thúc bằng âm /t/ nên -ed đọc /ɪd/; designed, preserved, explored đọc /d/.',
    translationVi: 'designed (thiết kế), preserved (bảo tồn), decorated (trang trí), explored (khám phá).',
    ruleVi: 'Tận cùng /t/ hoặc /d/ khi thêm -ed đọc thành /ɪd/.',
    knowledgeLabel: 'Phát âm đuôi -ed',
  },
];

// Ensure item 16 in PHONETICS_SEED_POOL has clean 3-vs-1 /z/ vs /s/ options
PHONETICS_SEED_POOL[15] = {
  prompt: 'Question 16: Choose the word whose underlined ending -s is pronounced differently.',
  options: ['artisan[u]s[/u]', 'skill[u]s[/u]', 'garden[u]s[/u]', 'habit[u]s[/u]'],
  correctIndex: 3,
  explanationVi: '"habits" tận cùng bằng âm vô thanh /t/ nên -s đọc /s/; artisans, skills, gardens đều tận cùng bằng âm hữu thanh nên -s đọc /z/.',
  translationVi: 'artisans (nghệ nhân), skills (kỹ năng), gardens (khu vườn), habits (thói quen).',
  ruleVi: 'Sau âm vô thanh /p, t, k, f, θ/, đuôi -s đọc là /s/.',
  knowledgeLabel: 'Phát âm đuôi -s/-es',
};

const COMMUNICATION_SEED_POOL: MiniSeedItem[] = [
  {
    prompt: 'Exchange 1: Arrange the utterances into a polite invitation dialogue.',
    dialogueLines: [
      'a. Lan: I’d love to! Should I bring anything?',
      'b. Minh: Would you like to join our clean-up campaign this Sunday?',
      'c. Minh: Just bring a reusable water bottle.',
    ],
    options: ['b - a - c', 'a - b - c', 'b - c - a', 'c - a - b'],
    correctIndex: 0,
    explanationVi: 'Minh mời Lan (b) -> Lan nhận lời và hỏi mang gì (a) -> Minh trả lời chi tiết (c).',
    translationVi: 'Minh mời Lan tham gia chiến dịch dọn sạch môi trường vào Chủ nhật.',
    ruleVi: 'Lời mời đi đầu, theo sau là phản hồi nhận lời.',
  },
  {
    prompt: 'Exchange 2: Arrange the utterances into a logical help-seeking exchange.',
    dialogueLines: [
      'a. Tom: Not at all. Turn left at the traffic lights and you’ll see it.',
      'b. Hoa: Excuse me, do you mind showing me the way to the craft museum?',
      'c. Hoa: Thanks a lot for your help!',
      'd. Tom: You’re welcome.',
    ],
    options: ['b - a - c - d', 'a - b - c - d', 'b - c - a - d', 'd - b - a - c'],
    correctIndex: 0,
    explanationVi: 'Nhờ chỉ đường (b) -> Sẵn lòng chỉ dẫn (a) -> Cảm ơn (c) -> Đáp lễ (d).',
    translationVi: 'Hoa hỏi đường đến bảo tàng thủ công mỹ nghệ.',
    ruleVi: 'Cặp kề: Do you mind...? -> Not at all.',
  },
  {
    prompt: 'Exchange 3: Arrange the utterances into a congratulation exchange.',
    dialogueLines: [
      'a. Nam: Congratulations on winning first prize in the English speaking contest!',
      'b. Linh: Thank you so much, Nam. I practiced every evening.',
      'c. Nam: You really deserved it!',
    ],
    options: ['a - b - c', 'b - a - c', 'a - c - b', 'c - a - b'],
    correctIndex: 0,
    explanationVi: 'Nam chúc mừng (a) -> Linh cảm ơn và chia sẻ quá trình luyện tập (b) -> Nam khen ngợi (c).',
    translationVi: 'Nam chúc mừng Linh giành giải Nhất cuộc thi hùng biện tiếng Anh.',
    ruleVi: 'Chúc mừng -> Cảm ơn -> Động viên tiếp.',
  },
  {
    prompt: 'Exchange 4: Arrange the utterances into an apology and response exchange.',
    dialogueLines: [
      'a. Mai: Never mind. We can start reviewing the slides now.',
      'b. Huy: I’m sorry I’m ten minutes late; the bus was stuck in traffic.',
      'c. Huy: Thanks for understanding!',
    ],
    options: ['b - a - c', 'a - b - c', 'b - c - a', 'c - b - a'],
    correctIndex: 0,
    explanationVi: 'Huy xin lỗi vì đến muộn (b) -> Mai thông cảm ("Never mind") (a) -> Huy cảm ơn (c).',
    translationVi: 'Huy xin lỗi Mai vì xe buýt tắc đường khiến cậu đến muộn.',
    ruleVi: 'Xin lỗi (I’m sorry) luôn đứng trước lời chấp nhận (Never mind).',
  },
  {
    prompt: 'Exchange 5: Arrange the utterances into a healthy lifestyle suggestion.',
    dialogueLines: [
      'a. Doctor: You should go to bed before 10:30 p.m. and limit screen time.',
      'b. Teen: I often feel sleepy in class because I stay up late.',
      'c. Teen: Thank you, doctor. I’ll follow your advice.',
    ],
    options: ['b - a - c', 'a - b - c', 'c - a - b', 'b - c - a'],
    correctIndex: 0,
    explanationVi: 'Học sinh nêu vấn đề (b) -> Bác sĩ khuyên giải pháp (a) -> Học sinh cảm ơn (c).',
    translationVi: 'Học sinh hỏi bác sĩ lời khuyên khi hay buồn ngủ trên lớp.',
    ruleVi: 'Nêu vấn đề -> Đưa lời khuyên -> Cảm ơn.',
  },
  {
    prompt: 'Exchange 6: Arrange the utterances into an exchange asking for permission.',
    dialogueLines: [
      'a. Teacher: Yes, of course. Please return it before Friday.',
      'b. Student: May I borrow this English reference book for two days?',
      'c. Student: I will. Thank you, Ms. Ha!',
    ],
    options: ['b - a - c', 'a - b - c', 'b - c - a', 'c - a - b'],
    correctIndex: 0,
    explanationVi: 'Học sinh xin phép mượn sách (b) -> Cô giáo đồng ý kèm dặn dò (a) -> Học sinh xác nhận và cảm ơn (c).',
    translationVi: 'Học sinh xin phép cô giáo mượn sách tham khảo tiếng Anh.',
    ruleVi: 'May I...? -> Yes, of course -> Cảm ơn.',
  },
  {
    prompt: 'Exchange 7: Arrange the utterances into an opinion-sharing conversation.',
    dialogueLines: [
      'a. An: Personally, I think building more cycle lanes makes the city greener.',
      'b. Binh: What do you think about public transport in our town?',
      'c. Binh: I completely agree with you.',
    ],
    options: ['b - a - c', 'a - b - c', 'b - c - a', 'c - b - a'],
    correctIndex: 0,
    explanationVi: 'Bình hỏi ý kiến (b) -> An nêu quan điểm cá nhân (a) -> Bình đồng tình (c).',
    translationVi: 'Bình và An trao đổi ý kiến về giao thông công cộng ở thị trấn.',
    ruleVi: 'What do you think...? đi trước câu nêu quan điểm Personally, I think....',
  },
  {
    prompt: 'Exchange 8: Arrange the utterances into a friendly reminder exchange.',
    dialogueLines: [
      'a. Mom: Don’t forget to pack your umbrella; it might rain this afternoon.',
      'b. Long: Thanks for reminding me, Mom. I’m putting it in my backpack now.',
      'c. Mom: Have a great day at school!',
      'd. Long: Bye, Mom!',
    ],
    options: ['a - b - c - d', 'b - a - c - d', 'a - c - b - d', 'd - a - b - c'],
    correctIndex: 0,
    explanationVi: 'Mẹ nhắc mang ô (a) -> Con cảm ơn và bỏ vào ba lô (b) -> Mẹ chúc ngày vui (c) -> Con chào tạm biệt (d).',
    translationVi: 'Mẹ nhắc Long mang ô trước khi đi học.',
    ruleVi: 'Don’t forget to... -> Thanks for reminding me -> Chào tạm biệt.',
  },
  {
    prompt: 'Exchange 9: Arrange the utterances into a travel planning dialogue.',
    dialogueLines: [
      'a. Vy: Why don’t we take a boat trip around Trang An?',
      'b. Khoa: Where should we go during our eco-tour next weekend?',
      'c. Khoa: That sounds amazing! Let’s book the tickets.',
    ],
    options: ['b - a - c', 'a - b - c', 'b - c - a', 'c - a - b'],
    correctIndex: 0,
    explanationVi: 'Khoa hỏi nên đi đâu (b) -> Vy gợi ý đi thuyền Tràng An (a) -> Khoa tán thành đặt vé (c).',
    translationVi: 'Khoa và Vy lên kế hoạch chuyến du lịch sinh thái cuối tuần tới.',
    ruleVi: 'Câu hỏi Where...? mở đầu, nối tiếp bằng đề xuất Why don’t we...?.',
  },
  {
    prompt: 'Exchange 10: Arrange the utterances into a compliment response exchange.',
    dialogueLines: [
      'a. Elena: Thank you! My grandmother taught me how to weave it.',
      'b. Peter: What a colourful handmade scarf you are wearing!',
      'c. Peter: She must be a very skilled artisan.',
    ],
    options: ['b - a - c', 'a - b - c', 'b - c - a', 'c - a - b'],
    correctIndex: 0,
    explanationVi: 'Peter khen chiếc khăn (b) -> Elena cảm ơn và kể bà dạy dệt (a) -> Peter khen bà khéo tay (c).',
    translationVi: 'Peter khen chiếc khăn thủ công của Elena và biết bà bạn ấy dạy làm.',
    ruleVi: 'Lời khen ("What a...") luôn đứng trước lời cảm ơn đáp lại.',
  },
  {
    prompt: 'Exchange 11: Arrange the utterances into a dialogue offering help at school.',
    dialogueLines: [
      'a. Nick: Oh, yes please! These science posters are quite heavy.',
      'b. Trang: Shall I help you carry those posters to the hall?',
      'c. Trang: No problem, let’s take half each.',
    ],
    options: ['b - a - c', 'a - b - c', 'b - c - a', 'c - a - b'],
    correctIndex: 0,
    explanationVi: 'Trang đề nghị giúp (b) -> Nick vui vẻ nhận lời (a) -> Trang chia đôi công việc (c).',
    translationVi: 'Trang đề nghị giúp Nick mang áp phích khoa học vào hội trường.',
    ruleVi: 'Shall I...? là câu đề nghị giúp đỡ, đi đầu hội thoại.',
  },
  {
    prompt: 'Exchange 12: Arrange the utterances into a polite refusal of an invitation.',
    dialogueLines: [
      'a. Khoa: Thanks for inviting me, but I have to visit my grandparents.',
      'b. Phong: Are you free to play badminton with us this afternoon?',
      'c. Phong: That’s fine. Maybe next Saturday!',
    ],
    options: ['b - a - c', 'a - b - c', 'c - a - b', 'b - c - a'],
    correctIndex: 0,
    explanationVi: 'Phong hỏi rủ đi chơi (b) -> Khoa cảm ơn và từ chối khéo kèm lý do (a) -> Phong thông cảm hẹn dịp khác (c).',
    translationVi: 'Phong rủ Khoa chơi cầu lông nhưng Khoa bận về thăm ông bà.',
    ruleVi: 'Từ chối lịch sự: Thanks for inviting me, but....',
  },
  {
    prompt: 'Exchange 13: Arrange the utterances into an agreement exchange about green habits.',
    dialogueLines: [
      'a. Vy: I couldn’t agree more. Reusable bottles reduce plastic waste quickly.',
      'b. Tuan: Every student should bring a personal water bottle instead of buying plastic ones.',
      'c. Tuan: Let’s propose this idea to our Youth Union.',
    ],
    options: ['b - a - c', 'a - b - c', 'b - c - a', 'c - a - b'],
    correctIndex: 0,
    explanationVi: 'Tuấn nêu đề xuất (b) -> Vy hoàn toàn đồng ý ("I couldn’t agree more") (a) -> Tuấn chốt hành động (c).',
    translationVi: 'Tuấn và Vy thống nhất đề xuất mang bình nước cá nhân lên Đoàn trường.',
    ruleVi: '"I couldn’t agree more" nghĩa là hoàn toàn đồng ý, luôn đứng sau một ý kiến.',
  },
  {
    prompt: 'Exchange 14: Arrange the utterances into a good-luck wish exchange.',
    dialogueLines: [
      'a. Linh: Good luck with your guitar performance tonight!',
      'b. Nam: Thanks a lot! I feel a bit nervous though.',
      'c. Linh: Take a deep breath—you’ll play wonderfully.',
    ],
    options: ['a - b - c', 'b - a - c', 'a - c - b', 'c - a - b'],
    correctIndex: 0,
    explanationVi: 'Linh chúc may mắn (a) -> Nam cảm ơn và chia sẻ hồi hộp (b) -> Linh trấn an (c).',
    translationVi: 'Linh chúc Nam biểu diễn ghi-ta thành công tối nay.',
    ruleVi: 'Good luck -> Thanks -> Lời động viên.',
  },
  {
    prompt: 'Exchange 15: Arrange the utterances into a clarification exchange in class.',
    dialogueLines: [
      'a. Teacher: Sure. "Artisan" means someone who makes things skilfully by hand.',
      'b. Student: Excuse me, could you explain what "artisan" means?',
      'c. Student: Got it, thank you!',
    ],
    options: ['b - a - c', 'a - b - c', 'b - c - a', 'c - a - b'],
    correctIndex: 0,
    explanationVi: 'Học sinh hỏi giải thích từ mới (b) -> Giáo viên giải thích (a) -> Học sinh xác nhận đã hiểu (c).',
    translationVi: 'Học sinh nhờ cô giáo giải thích nghĩa của từ "artisan".',
    ruleVi: 'Hỏi nghĩa -> Giải thích -> Xác nhận đã hiểu ("Got it").',
  },
  {
    prompt: 'Exchange 16: Arrange the utterances into a polite request at a library.',
    dialogueLines: [
      'a. Librarian: Certainly, please write your student ID on this card.',
      'b. Mai: Could you help me renew these two history books?',
      'c. Mai: Here is my ID. Thank you!',
      'd. Librarian: You’re welcome. They are due next month.',
    ],
    options: ['b - a - c - d', 'a - b - c - d', 'b - c - a - d', 'c - b - a - d'],
    correctIndex: 0,
    explanationVi: 'Mai nhờ gia hạn sách (b) -> Thủ thư đồng ý và hướng dẫn (a) -> Mai đưa thẻ và cảm ơn (c) -> Thủ thư báo hạn mới (d).',
    translationVi: 'Mai nhờ cô thủ thư gia hạn hai quyển sách lịch sử.',
    ruleVi: 'Could you...? -> Certainly -> Cảm ơn -> Đáp lễ.',
  },
  {
    prompt: 'Exchange 17: Arrange the utterances into a dialogue sharing study plans.',
    dialogueLines: [
      'a. Minh: I’m going to practise reading comprehension passages for thirty minutes every evening.',
      'b. Hoa: How do you plan to prepare for the Grade 10 English exam?',
      'c. Hoa: That sounds like a smart routine.',
    ],
    options: ['b - a - c', 'a - b - c', 'b - c - a', 'c - a - b'],
    correctIndex: 0,
    explanationVi: 'Hoa hỏi kế hoạch ôn thi (b) -> Minh nêu lịch luyện tập (a) -> Hoa nhận xét tích cực (c).',
    translationVi: 'Hoa hỏi Minh kế hoạch ôn thi tiếng Anh vào lớp 10.',
    ruleVi: 'Câu hỏi How...? đi đầu, theo sau là câu trả lời "I’m going to...".',
  },
  {
    prompt: 'Exchange 18: Arrange the utterances into a sympathy exchange.',
    dialogueLines: [
      'a. Lan: My laptop broke down right before I saved my English presentation.',
      'b. Binh: Oh no, I’m so sorry to hear that! Can I lend you mine?',
      'c. Lan: That would be a huge help. Thank you, Binh!',
    ],
    options: ['a - b - c', 'b - a - c', 'a - c - b', 'c - a - b'],
    correctIndex: 0,
    explanationVi: 'Lan kể sự cố hỏng máy (a) -> Bình chia sẻ cảm thông và đề nghị cho mượn máy (b) -> Lan cảm ơn (c).',
    translationVi: 'Bình an ủi Lan khi laptop bị hỏng và cho bạn mượn máy.',
    ruleVi: 'Thông báo tin buồn -> I’m sorry to hear that -> Đề nghị hỗ trợ.',
  },
  {
    prompt: 'Exchange 19: Arrange the utterances into a weekend eco-tour discussion.',
    dialogueLines: [
      'a. An: Yes, I visited Cuc Phuong National Park with my club last spring.',
      'b. Nick: Have you ever taken a guided nature walk?',
      'c. Nick: Did you see many rare plants there?',
      'd. An: Plenty! The guide explained their medical uses.',
    ],
    options: ['b - a - c - d', 'a - b - c - d', 'b - c - a - d', 'c - d - b - a'],
    correctIndex: 0,
    explanationVi: 'Nick hỏi trải nghiệm (b) -> An trả lời đã từng đi Cúc Phương (a) -> Nick hỏi thêm về cây quý ở đó ("there" = Cúc Phương) (c) -> An trả lời (d).',
    translationVi: 'Nick và An trò chuyện về chuyến đi bộ khám phá thiên nhiên ở Cúc Phương.',
    ruleVi: 'Đại từ "there" ở lượt c chỉ Cúc Phương ở lượt a.',
  },
  {
    prompt: 'Exchange 20: Arrange the utterances into a polite disagreement dialogue.',
    dialogueLines: [
      'a. Huy: Actually, I see it differently. Online courses still lack face-to-face practice.',
      'b. Mai: I believe studying completely online can replace traditional classrooms.',
      'c. Mai: Good point—combining both methods might work best.',
    ],
    options: ['b - a - c', 'a - b - c', 'b - c - a', 'c - a - b'],
    correctIndex: 0,
    explanationVi: 'Mai nêu quan điểm (b) -> Huy bày tỏ ý kiến khác lịch sự ("Actually, I see it differently") (a) -> Mai tiếp thu và dung hòa (c).',
    translationVi: 'Mai và Huy trao đổi quan điểm về học trực tuyến và lớp học truyền thống.',
    ruleVi: 'Không đồng ý lịch sự: "Actually, I see it differently...".',
  },
];

const GRAMMAR_SEED_POOL: MiniSeedItem[] = [
  {
    prompt: 'My sister usually ______ twenty minutes every morning reviewing English vocabulary.',
    options: ['spend', 'spends', 'spent', 'is spending'],
    correctIndex: 1,
    explanationVi: 'Chủ ngữ số ít "My sister" kết hợp trạng từ tần suất "usually" -> chia Hiện tại đơn thêm -s ("spends").',
    translationVi: 'Chị gái tôi thường dành 20 phút mỗi sáng để ôn tập từ vựng tiếng Anh.',
    ruleVi: 'Chủ ngữ ngôi 3 số ít + V(s/es) ở thì Hiện tại đơn.',
    knowledgeLabel: 'Present simple',
  },
  {
    prompt: 'The community library ______ at 7:30 a.m. and closes at 8:00 p.m. on weekdays.',
    options: ['open', 'opens', 'opened', 'has opened'],
    correctIndex: 1,
    explanationVi: 'Lịch trình cố định hằng ngày dùng thì Hiện tại đơn; chủ ngữ "The community library" số ít nên chọn "opens".',
    translationVi: 'Thư viện cộng đồng mở cửa lúc 7:30 sáng và đóng cửa lúc 8:00 tối các ngày trong tuần.',
    ruleVi: 'Thời gian biểu cố định -> Hiện tại đơn.',
    knowledgeLabel: 'Present simple',
  },
  {
    prompt: 'Listen! Some local artisans ______ folk songs in the village courtyard.',
    options: ['sing', 'are singing', 'sang', 'have sung'],
    correctIndex: 1,
    explanationVi: 'Dấu hiệu "Listen!" chỉ hành động đang diễn ra ngay lúc nói -> dùng Hiện tại tiếp diễn ("are singing").',
    translationVi: 'Nghe kìa! Một số nghệ nhân địa phương đang hát dân ca ngoài sân đình.',
    ruleVi: 'Look! / Listen! / Right now -> Hiện tại tiếp diễn (am/is/are + V-ing).',
    knowledgeLabel: 'Present continuous',
  },
  {
    prompt: 'While we ______ along the riverbank yesterday, we spotted several rare birds.',
    options: ['walked', 'were walking', 'are walking', 'walk'],
    correctIndex: 1,
    explanationVi: 'Hành động đang diễn ra trong quá khứ (were walking) thì hành động khác xen vào (spotted).',
    translationVi: 'Trong lúc chúng tôi đang đi dạo dọc bờ sông hôm qua, chúng tôi bắt gặp vài loài chim quý.',
    ruleVi: 'While + S + was/were + V-ing, S + V2/ed.',
    knowledgeLabel: 'Past continuous',
  },
  {
    prompt: 'Nam ______ in this coastal town since his family moved here in 2018.',
    options: ['lived', 'lives', 'has lived', 'is living'],
    correctIndex: 2,
    explanationVi: 'Có mệnh đề chỉ mốc thời gian kéo dài tới hiện tại "since his family moved here" -> dùng Hiện tại hoàn thành ("has lived").',
    translationVi: 'Nam đã sống ở thị trấn ven biển này kể từ khi gia đình bạn ấy chuyển đến vào năm 2018.',
    ruleVi: 'since + mốc quá khứ / Mệnh đề QKĐ -> Hiện tại hoàn thành.',
    knowledgeLabel: 'Present perfect',
  },
  {
    prompt: 'If teenagers ______ enough sleep every night, they will concentrate better at school.',
    options: ['get', 'got', 'will get', 'getting'],
    correctIndex: 0,
    explanationVi: 'Câu điều kiện loại 1: mệnh đề If chia ở Hiện tại đơn ("get"), mệnh đề chính dùng "will + V".',
    translationVi: 'Nếu thanh thiếu niên ngủ đủ giấc mỗi đêm, các bạn sẽ tập trung tốt hơn ở trường.',
    ruleVi: 'If + S + V(HTĐ), S + will/can/should + V.',
    knowledgeLabel: 'First conditional',
  },
  {
    prompt: 'Minh wishes he ______ more fluent in speaking English during group discussions.',
    options: ['is', 'was/were', 'will be', 'has been'],
    correctIndex: 1,
    explanationVi: 'Câu ước cho hiện tại (Wish + S + V2/ed): động từ "be" dùng "were" hoặc "was" (chuẩn trang trọng dùng were/was).',
    translationVi: 'Minh ước mình nói tiếng Anh trôi chảy hơn trong các buổi thảo luận nhóm.',
    ruleVi: 'S + wish(es) + S + V(quá khứ đơn) cho điều ước hiện tại.',
    knowledgeLabel: 'Wish (present)',
  },
  {
    prompt: 'The pottery workshop ______ attracts hundreds of students each weekend was built in 1995.',
    options: ['who', 'which', 'whose', 'whom'],
    correctIndex: 1,
    explanationVi: '"The pottery workshop" là danh từ chỉ vật/nơi đóng vai trò chủ ngữ của động từ "attracts" -> dùng "which".',
    translationVi: 'Xưởng gốm – nơi thu hút hàng trăm học sinh mỗi cuối tuần – được xây dựng năm 1995.',
    ruleVi: 'N(vật) + which + V.',
    knowledgeLabel: 'Relative pronouns',
  },
  {
    prompt: 'Our school library is becoming ______ crowded as final exams approach.',
    options: ['more and more', 'most and most', 'much and much', 'the more'],
    correctIndex: 0,
    explanationVi: 'So sánh tăng tiến với tính từ dài/hai âm tiết "crowded": "more and more + adj" (ngày càng đông đúc).',
    translationVi: 'Thư viện trường chúng tôi ngày càng đông đúc khi kỳ thi cuối kỳ đến gần.',
    ruleVi: 'So sánh lũy tiến: more and more + tính từ dài.',
    knowledgeLabel: 'Double comparatives',
  },
  {
    prompt: 'Mai asked her teacher how ______ her pronunciation of English vowels.',
    options: ['improve', 'to improve', 'improving', 'improved'],
    correctIndex: 1,
    explanationVi: 'Sau từ để hỏi trong câu tường thuật ngắn gọn dùng cấu trúc "Wh-word + to V" (how to improve).',
    translationVi: 'Mai hỏi cô giáo cách cải thiện phát âm nguyên âm tiếng Anh.',
    ruleVi: 'ask/tell/wonder + Wh-word + to V.',
    knowledgeLabel: 'Wh-word + to-infinitive',
  },
  {
    prompt: '______ the heavy rain, all volunteers completed planting trees around the lake.',
    options: ['Although', 'Despite', 'Because', 'Even though'],
    correctIndex: 1,
    explanationVi: '"the heavy rain" là cụm danh từ (không có động từ chia thì) -> dùng giới từ nhượng bộ "Despite".',
    translationVi: 'Mặc dù trời mưa to, tất cả tình nguyện viên vẫn trồng xong cây quanh hồ.',
    ruleVi: 'Despite / In spite of + Cụm danh từ / V-ing.',
    knowledgeLabel: 'Adverbial clause of concession',
  },
  {
    prompt: 'We stopped at the craft shop ______ buy some handmade bamboo souvenirs.',
    options: ['in order to', 'so that', 'because of', 'although'],
    correctIndex: 0,
    explanationVi: 'Phía sau là động từ nguyên thể "buy" chỉ mục đích -> chọn "in order to" (so that phải đi với mệnh đề).',
    translationVi: 'Chúng tôi dừng ở cửa hàng thủ công để mua vài món quà lưu niệm bằng tre.',
    ruleVi: 'in order to / so as to + V(nguyên thể).',
    knowledgeLabel: 'To-infinitive of purpose',
  },
  {
    prompt: 'Everyone in the school club ______ excited about the upcoming field trip.',
    options: ['are', 'is', 'were', 'have been'],
    correctIndex: 1,
    explanationVi: 'Đại từ bất định "Everyone" luôn chia với động từ số ít -> "is".',
    translationVi: 'Mọi người trong câu lạc bộ trường đều hào hứng với chuyến đi thực tế sắp tới.',
    ruleVi: 'Everyone / Somebody / Nothing + động từ số ít.',
    knowledgeLabel: 'Subject-Verb agreement',
  },
  {
    prompt: 'There isn’t ______ information about the summer volunteer camp on the notice board yet.',
    options: ['many', 'much', 'a few', 'several'],
    correctIndex: 1,
    explanationVi: '"information" là danh từ không đếm được trong câu phủ định -> dùng "much".',
    translationVi: 'Chưa có nhiều thông tin về trại hè tình nguyện trên bảng thông báo.',
    ruleVi: 'much + danh từ không đếm được (trong câu phủ định/nghi vấn).',
    knowledgeLabel: 'Quantifiers',
  },
  {
    prompt: 'Wait here ______ the tour guide returns with our entrance tickets.',
    options: ['until', 'during', 'since', 'because'],
    correctIndex: 0,
    explanationVi: 'Liên từ thời gian "until" (cho đến khi) nối mệnh đề chính với hành động hoàn tất trong tương lai chia ở Hiện tại đơn ("returns").',
    translationVi: 'Hãy đợi ở đây cho đến khi hướng dẫn viên quay lại cùng vé vào cổng.',
    ruleVi: 'until + S + V(hiện tại đơn) để chỉ mốc tương lai.',
    knowledgeLabel: 'Adverbial clause of time',
  },
  {
    prompt: 'My father suggested ______ solar panels on our roof to save electricity.',
    options: ['install', 'to install', 'installing', 'installed'],
    correctIndex: 2,
    explanationVi: 'Động từ "suggest" khi không có mệnh đề "that" luôn đi với V-ing (suggest + V-ing).',
    translationVi: 'Bố tôi gợi ý lắp đặt tấm pin mặt trời trên mái nhà để tiết kiệm điện.',
    ruleVi: 'suggest + V-ing hoặc suggest + (that) + S + (should) + V.',
    knowledgeLabel: 'Verb forms (V-ing / Gerund)',
  },
  {
    prompt: 'The traditional festival was ______ interesting that tourists stayed until midnight.',
    options: ['so', 'such', 'too', 'enough'],
    correctIndex: 0,
    explanationVi: 'Phía sau chỗ trống là tính từ "interesting" + mệnh đề "that..." -> dùng cấu trúc "so + adj + that".',
    translationVi: 'Lễ hội truyền thống thú vị đến nỗi du khách ở lại đến tận nửa đêm.',
    ruleVi: 'so + adj/adv + that + mệnh đề.',
    knowledgeLabel: 'So/such...that',
  },
  {
    prompt: 'Rewrite: "I will visit Ha Long Bay next month," Lan told me.',
    options: [
      'Lan told me that she would visit Ha Long Bay the following month.',
      'Lan told me that she will visit Ha Long Bay next month.',
      'Lan asked me if she would visit Ha Long Bay the following month.',
      'Lan told me that I would visit Ha Long Bay the next month.',
    ],
    correctIndex: 0,
    explanationVi: 'Tường thuật câu trần thuật: đổi "I" -> "she", lùi "will visit" -> "would visit", đổi "next month" -> "the following month".',
    translationVi: 'Lan nói với tôi rằng bạn ấy sẽ thăm Vịnh Hạ Long vào tháng sau.',
    ruleVi: 'Reported statements: lùi thì + đổi đại từ + đổi trạng ngữ thời gian.',
    knowledgeLabel: 'Reported speech',
    exerciseType: 'sentence_transformation',
  },
  {
    prompt: 'Rewrite: Studying in a quiet library is more effective than studying in a noisy café.',
    options: [
      'Studying in a noisy café is not as effective as studying in a quiet library.',
      'Studying in a noisy café is more effective than studying in a quiet library.',
      'Studying in a quiet library is less effective than studying in a noisy café.',
      'Studying in a noisy café is the most effective way for students.',
    ],
    correctIndex: 0,
    explanationVi: 'A hơn B tương đương B không bằng A ("not as effective as").',
    translationVi: 'Học ở quán cà phê ồn ào không hiệu quả bằng học ở thư viện yên tĩnh.',
    ruleVi: 'A is more + adj + than B <=> B is not as + adj + as A.',
    knowledgeLabel: 'Comparisons',
    exerciseType: 'sentence_transformation',
  },
  {
    prompt: 'Combine: We practise English every day. We feel confident in oral tests.',
    options: [
      'The more we practise English, the more confident we feel in oral tests.',
      'The most we practise English, the most confident we feel in oral tests.',
      'Because we practise English every day, so we feel confident.',
      'Although we practise English every day, we feel confident.',
    ],
    correctIndex: 0,
    explanationVi: 'Dùng so sánh kép "The more..., the more..." diễn tả hai vế tỷ lệ thuận.',
    translationVi: 'Càng luyện tiếng Anh nhiều, chúng ta càng tự tin trong bài thi nói.',
    ruleVi: 'The more + S + V, the more + adj + S + V.',
    knowledgeLabel: 'Double comparatives',
    exerciseType: 'sentence_combination',
  },
];

const VOCAB_SEED_POOL: MiniSeedItem[] = [
  {
    prompt: 'Bat Trang is famous for skilled ______ who have preserved pottery making for generations.',
    options: ['artisans', 'tourists', 'passengers', 'inspectors'],
    correctIndex: 0,
    explanationVi: '"artisan" nghĩa là nghệ nhân lành nghề (Unit 1 Global Success 9).',
    translationVi: 'Bát Tràng nổi tiếng với những nghệ nhân khéo léo gìn giữ nghề gốm qua nhiều thế hệ.',
    ruleVi: 'artisan = nghệ nhân thủ công.',
  },
  {
    prompt: 'We should ______ down on single-use plastic bags to protect marine ecosystems.',
    options: ['cut', 'look', 'get', 'pass'],
    correctIndex: 0,
    explanationVi: '"cut down on" nghĩa là cắt giảm (Unit 2 Global Success 9).',
    translationVi: 'Chúng ta nên cắt giảm túi ni-lông dùng một lần để bảo vệ hệ sinh thái biển.',
    ruleVi: 'cut down on = reduce (cắt giảm).',
  },
  {
    prompt: 'Heavy traffic congestion during rush hours makes commuters feel ______.',
    options: ['stressed out', 'well-balanced', 'magnificent', 'historic'],
    correctIndex: 0,
    explanationVi: '"stressed out" nghĩa là căng thẳng, mệt mỏi (Unit 2 & 3 Global Success 9).',
    translationVi: 'Ùn tắc giao thông vào giờ cao điểm khiến người đi làm cảm thấy căng thẳng.',
    ruleVi: 'stressed out = cảm thấy áp lực, căng thẳng.',
  },
  {
    prompt: 'Grandparents often ______ traditional stories and recipes to their grandchildren.',
    options: ['pass down', 'carry out', 'find out', 'turn off'],
    correctIndex: 0,
    explanationVi: '"pass down" nghĩa là truyền lại cho thế hệ sau (Unit 1 Global Success 9).',
    translationVi: 'Ông bà thường truyền lại những câu chuyện và công thức truyền thống cho con cháu.',
    ruleVi: 'pass down = truyền lại qua thế hệ.',
  },
  {
    prompt: 'Every teenager needs a ______ diet with plenty of vegetables and daily physical exercise.',
    options: ['well-balanced', 'overcrowded', 'repetitive', 'helpless'],
    correctIndex: 0,
    explanationVi: '"well-balanced diet" là chế độ ăn cân bằng (Unit 3 Global Success 9).',
    translationVi: 'Mỗi thanh thiếu niên cần một chế độ ăn cân bằng với nhiều rau xanh và vận động hằng ngày.',
    ruleVi: 'well-balanced diet / lifestyle.',
  },
  {
    prompt: 'Ha Long Bay is widely recognised as a ______ natural wonder of Viet Nam.',
    options: ['magnificent', 'demanding', 'anxious', 'electronic'],
    correctIndex: 0,
    explanationVi: '"magnificent" nghĩa là tráng lệ, hùng vĩ (Unit 7 Global Success 9).',
    translationVi: 'Vịnh Hạ Long được công nhận rộng rãi là một kỳ quan thiên nhiên tráng lệ của Việt Nam.',
    ruleVi: 'magnificent landscape / wonder.',
  },
  {
    prompt: 'Before planning an international trip, travellers should carefully prepare their ______.',
    options: ['itinerary', 'privacy', 'congestion', 'facility'],
    correctIndex: 0,
    explanationVi: '"itinerary" là lịch trình chuyến đi (Unit 8 Global Success 9).',
    translationVi: 'Trước khi lên kế hoạch đi nước ngoài, du khách nên chuẩn bị kỹ lịch trình.',
    ruleVi: 'travel itinerary = lịch trình du lịch.',
  },
  {
    prompt: 'Reading bilingual books helps students ______ their English vocabulary naturally.',
    options: ['expand', 'pollute', 'delay', 'memorise'],
    correctIndex: 0,
    explanationVi: '"expand vocabulary" là mở rộng vốn từ vựng (Unit 9 Global Success 9).',
    translationVi: 'Đọc sách song ngữ giúp học sinh mở rộng vốn từ tiếng Anh một cách tự nhiên.',
    ruleVi: 'expand / enrich vocabulary.',
  },
  {
    prompt: 'Clean parks and safe pavements make a city much more ______ for all residents.',
    options: ['liveable', 'live', 'living', 'life'],
    correctIndex: 0,
    explanationVi: 'Sau "more" cần tính từ "liveable" (đáng sống) — Unit 2 Global Success 9.',
    translationVi: 'Công viên sạch và vỉa hè an toàn giúp thành phố trở nên đáng sống hơn nhiều.',
    ruleVi: 'liveable city = thành phố đáng sống.',
  },
  {
    prompt: 'Students should give ______ to core subjects instead of wasting time on games.',
    options: ['priority', 'permission', 'attraction', 'generation'],
    correctIndex: 0,
    explanationVi: 'Cụm cố định "give priority to" (dành sự ưu tiên cho) — Unit 3 Global Success 9.',
    translationVi: 'Học sinh nên ưu tiên cho các môn trọng tâm thay vì lãng phí thời gian chơi game.',
    ruleVi: 'give priority to + N.',
  },
  {
    prompt: 'This historic pagoda is very popular ______ both local people and overseas visitors.',
    options: ['with', 'for', 'at', 'of'],
    correctIndex: 0,
    explanationVi: 'Cấu trúc "be popular with someone" (được ai yêu thích).',
    translationVi: 'Ngôi chùa cổ này rất được cả người dân địa phương lẫn du khách nước ngoài yêu thích.',
    ruleVi: 'be popular with = được ưa chuộng bởi.',
  },
  {
    prompt: 'Modern tablets offer ______ tools for note-taking and language practice.',
    options: ['interactive', 'interaction', 'interact', 'interactively'],
    correctIndex: 0,
    explanationVi: 'Trước danh từ "tools" cần tính từ "interactive" (tương tác) — Unit 11 Global Success 9.',
    translationVi: 'Máy tính bảng hiện đại cung cấp các công cụ tương tác để ghi chú và luyện ngoại ngữ.',
    ruleVi: 'Adj + Noun: interactive tools.',
  },
  {
    prompt: 'When we went on an eco-tour, the guide reminded us not to ______ the wildlife.',
    options: ['disturb', 'preserve', 'admire', 'explore'],
    correctIndex: 0,
    explanationVi: '"disturb" nghĩa là làm phiền, quấy rầy động vật hoang dã.',
    translationVi: 'Khi đi du lịch sinh thái, hướng dẫn viên nhắc chúng tôi không làm phiền động vật hoang dã.',
    ruleVi: 'disturb wildlife = quấy nhiễu động vật hoang dã.',
  },
  {
    prompt: 'Knowing a foreign language well brings great ______ benefits in future careers.',
    options: ['practical', 'ancient', 'narrow', 'dusty'],
    correctIndex: 0,
    explanationVi: '"practical benefits" nghĩa là lợi ích thiết thực.',
    translationVi: 'Biết tốt một ngoại ngữ mang lại những lợi ích thiết thực trong nghề nghiệp tương lai.',
    ruleVi: 'practical benefits / skills.',
  },
  {
    prompt: 'You can ______ unfamiliar English words in an online dictionary within seconds.',
    options: ['look up', 'look after', 'take off', 'put off'],
    correctIndex: 0,
    explanationVi: '"look up" nghĩa là tra cứu thông tin/từ vựng.',
    translationVi: 'Bạn có thể tra cứu các từ tiếng Anh lạ trong từ điển trực tuyến chỉ trong vài giây.',
    ruleVi: 'look up = tra cứu; look after = chăm sóc.',
  },
  {
    prompt: 'Protecting tropical rainforests helps maintain the earth’s natural ______.',
    options: ['ecological balance', 'traffic jam', 'craft village', 'extended family'],
    correctIndex: 0,
    explanationVi: '"ecological balance" là cân bằng sinh thái (Unit 10 Global Success 9).',
    translationVi: 'Bảo vệ rừng mưa nhiệt đới giúp duy trì cân bằng sinh thái của Trái Đất.',
    ruleVi: 'ecological balance = cân bằng sinh thái.',
  },
  {
    prompt: 'Many students join career fairs to learn about future job ______.',
    options: ['opportunities', 'pollution', 'equipment', 'garbage'],
    correctIndex: 0,
    explanationVi: '"job opportunities" nghĩa là cơ hội nghề nghiệp (Unit 12 Global Success 9).',
    translationVi: 'Nhiều học sinh tham gia ngày hội hướng nghiệp để tìm hiểu cơ hội việc làm tương lai.',
    ruleVi: 'career / job opportunities.',
  },
  {
    prompt: 'Don’t forget to ______ all electrical appliances when leaving the classroom.',
    options: ['turn off', 'turn up', 'go on', 'break down'],
    correctIndex: 0,
    explanationVi: '"turn off" nghĩa là tắt các thiết bị điện để tiết kiệm năng lượng.',
    translationVi: 'Đừng quên tắt tất cả thiết bị điện khi rời khỏi lớp học.',
    ruleVi: 'turn off = tắt thiết bị.',
  },
  {
    prompt: 'Traditional Vietnamese families often valued close ______ between different generations.',
    options: ['relationships', 'destinations', 'exhibitions', 'announcements'],
    correctIndex: 0,
    explanationVi: '"relationships" (mối quan hệ gắn bó) phù hợp ngữ cảnh gia đình nhiều thế hệ (Unit 6).',
    translationVi: 'Gia đình truyền thống Việt Nam thường coi trọng mối quan hệ gắn kết giữa các thế hệ.',
    ruleVi: 'close relationships = mối quan hệ khăng khít.',
  },
  {
    prompt: 'The old town square looks ______ peaceful early in the morning before shops open.',
    options: ['remarkably', 'remark', 'remarkable', 'remarked'],
    correctIndex: 0,
    explanationVi: 'Trước tính từ "peaceful" cần trạng từ chỉ mức độ "remarkably" (vô cùng, đáng kể).',
    translationVi: 'Quảng trường phố cổ trông yên bình lạ thường vào sáng sớm trước khi các cửa hàng mở cửa.',
    ruleVi: 'Adv + Adj: remarkably peaceful.',
  },
];

function materializeMiniPool(
  idPrefix: string,
  pool: MiniSeedItem[],
  count: number,
  cognitivePattern: CognitiveLevel[],
  topicName: string,
  defaultExType: ExerciseTypeId,
  forcedKnowledgeTarget?: string
): QuestionItem[] {
  const letters = ['A', 'B', 'C', 'D'];
  const items: QuestionItem[] = [];
  for (let i = 1; i <= count; i++) {
    const seed = pool[(i - 1) % pool.length];
    const shift = (i - 1) % 4;
    const rotatedOpts = [0, 1, 2, 3].map((p) => seed.options[(p + 4 - shift) % 4]) as [
      string,
      string,
      string,
      string
    ];
    const newCorrect = (seed.correctIndex + shift) % 4;
    const cog = cognitivePattern[i - 1] || 'nhan_biet';
    const exType = seed.exerciseType || defaultExType;

    const distractorReasons = rotatedOpts.map((opt, idx) =>
      idx === newCorrect
        ? `${opt}: đáp án chính xác phù hợp quy tắc và ngữ cảnh (Đúng).`
        : `${opt}: chưa đúng về quy tắc ngữ âm / ngữ pháp hoặc ngữ nghĩa của câu.`
    ) as [string, string, string, string];

    items.push(
      makeSampleQuestion(i, {
        exerciseType: exType,
        strand:
          exType === 'sentence_transformation' || exType === 'sentence_combination'
            ? 'Writing'
            : 'Language',
        cognitiveLevel: cog,
        topic: topicName,
        knowledgeTarget: forcedKnowledgeTarget || seed.knowledgeLabel || topicName,
        instruction:
          exType === 'pronunciation'
            ? 'Mark the letter A, B, C, or D to indicate the word whose underlined part is pronounced differently.'
            : exType === 'communication'
            ? 'Mark the letter A, B, C, or D to indicate the best arrangement of utterances to make a meaningful exchange.'
            : 'Mark the letter A, B, C, or D to indicate the correct answer to complete each question.',
        prompt: seed.prompt,
        dialogueLines: seed.dialogueLines,
        options: rotatedOpts,
        correctIndex: newCorrect,
        detailedExplanationVi: seed.explanationVi,
        vietnameseTranslation: seed.translationVi,
        memoryRuleOrExample: seed.ruleVi,
        explanation: {
          correctAnswerSummary: `${letters[newCorrect]}. ${rotatedOpts[newCorrect]}`,
          testedKnowledge: forcedKnowledgeTarget || seed.knowledgeLabel || topicName,
          detailedExplanationVi: seed.explanationVi,
          distractorReasonsVi: distractorReasons,
          vietnameseTranslation: seed.translationVi,
          memoryRuleOrExample: seed.ruleVi,
          ipaBreakdown: seed.ipaBreakdown,
          encouragement: 'Rất tốt! Bạn đang luyện tập đúng trọng tâm chương trình lớp 9.',
        },
      })
    );
  }
  return items;
}

export function buildSampleTopicQuiz(topicItemId: string): GeneratedQuizBundle {
  const found = findKnowledgeItemById(topicItemId);
  const targetNameVi = found?.item.nameVi ?? 'Ngữ pháp trọng tâm';
  const targetNameEn = found?.item.nameEn ?? 'Core Grammar';
  const focus = found?.item.pedagogicalFocus ?? 'grammar';

  const cognitive20: CognitiveLevel[] = Array.from({ length: 20 }, (_, idx) =>
    idx < 8 ? 'nhan_biet' : idx < 14 ? 'thong_hieu' : 'van_dung'
  );

  let pool: MiniSeedItem[] = GRAMMAR_SEED_POOL;
  let defaultExType: ExerciseTypeId = 'vocab_grammar';

  if (focus === 'phonetics') {
    pool = PHONETICS_SEED_POOL;
    defaultExType = 'pronunciation';
  } else if (focus === 'communication') {
    pool = COMMUNICATION_SEED_POOL;
    defaultExType = 'communication';
  } else if (focus === 'vocabulary') {
    pool = VOCAB_SEED_POOL;
    defaultExType = 'vocab_grammar';
  } else {
    // Reorder Grammar pool so matching subtopic seeds appear right at Q1-Q3
    const lowerName = `${targetNameEn} ${targetNameVi}`.toLowerCase();
    const prioritized = GRAMMAR_SEED_POOL.filter((item) => {
      const lbl = (item.knowledgeLabel || '').toLowerCase();
      return (
        (lowerName.includes('present simple') && lbl.includes('present simple')) ||
        (lowerName.includes('present continuous') && lbl.includes('present continuous')) ||
        (lowerName.includes('past continuous') && lbl.includes('past continuous')) ||
        (lowerName.includes('present perfect') && lbl.includes('present perfect')) ||
        (lowerName.includes('conditional') && lbl.includes('conditional')) ||
        (lowerName.includes('wish') && lbl.includes('wish')) ||
        (lowerName.includes('relative') && lbl.includes('relative')) ||
        (lowerName.includes('compar') && lbl.includes('compar')) ||
        (lowerName.includes('reported') && lbl.includes('reported')) ||
        (lowerName.includes('quantifier') && lbl.includes('quantifier')) ||
        (lowerName.includes('concession') && lbl.includes('concession')) ||
        (lowerName.includes('reason') && lbl.includes('concession')) ||
        (lowerName.includes('so/such') && lbl.includes('so/such'))
      );
    });
    const rest = GRAMMAR_SEED_POOL.filter((item) => !prioritized.includes(item));
    pool = [...prioritized, ...rest];
  }

  const questions = materializeMiniPool(
    `sample_topic_${topicItemId}`,
    pool,
    20,
    cognitive20,
    `${targetNameVi} (${targetNameEn})`,
    defaultExType,
    `${targetNameVi} (${targetNameEn})`
  );

  const strandCounts = { Language: 0, Reading: 0, Writing: 0 };
  questions.forEach((q) => {
    strandCounts[q.strand] += 1;
  });

  const bundle: GeneratedQuizBundle = {
    id: `sample_topic_quiz_${topicItemId}`,
    mode: 'grammar_practice',
    title: `Bài tập mẫu: ${targetNameVi}`,
    subtitle: `${targetNameEn} · 20 câu (8 Nhận biết / 6 Thông hiểu / 6 Vận dụng)`,
    createdAt: new Date().toISOString(),
    isDemoSample: true,
    passages: [],
    questions,
    validation: {
      passed: true,
      attempts: 1,
      checkedAt: new Date().toISOString(),
      totalQuestions: 20,
      cognitiveCounts: { nhan_biet: 8, thong_hieu: 6, van_dung: 6 },
      strandCounts,
      answerDistribution: [5, 5, 5, 5],
      examBankComparisonNote: '',
      issues: [],
    },
    testedGrammarTargets: [targetNameEn],
  };
  bundle.validation = validateQuizBundle(bundle);
  return bundle;
}

export function buildSampleExerciseType(
  typeId: ExerciseTypeId,
  textbookTopicId: string
): GeneratedQuizBundle {
  const spec = EXERCISE_TYPE_SPECS.find((s) => s.id === typeId) ?? EXERCISE_TYPE_SPECS[0];
  const tbTopic = TEXTBOOK_TOPICS.find((t) => t.id === textbookTopicId) ?? TEXTBOOK_TOPICS[0];

  const passagesNeeded: ReadingPassage[] = [];
  let questions: QuestionItem[] = [];

  if (spec.defaultPassageCount > 0) {
    const sourcePool = SAMPLE_PRACTICE_EXAM_40.questions.filter((q) => q.exerciseType === typeId);
    const basePassage =
      SAMPLE_PRACTICE_EXAM_40.passages.find((p) =>
        typeId === 'announcement_cloze'
          ? p.passageType === 'announcement'
          : typeId === 'topic_cloze'
          ? p.passageType === 'topic_cloze'
          : p.passageType === 'reading_comprehension'
      ) ?? SAMPLE_PRACTICE_EXAM_40.passages[0];

    let qNum = 1;
    for (let pIdx = 1; pIdx <= spec.defaultPassageCount; pIdx++) {
      const pid = `sample_ex_p_${typeId}_${pIdx}`;
      let content = basePassage.content;
      if (typeId === 'announcement_cloze' || typeId === 'topic_cloze') {
        const startBlank = typeId === 'announcement_cloze' ? 17 : 20;
        for (let k = 0; k < spec.questionsPerPassage; k++) {
          content = content.replace(`[${startBlank + k}]`, `[${qNum + k}]`);
        }
      }
      passagesNeeded.push({
        ...basePassage,
        id: pid,
        title: `${basePassage.title} — Bài số ${pIdx} (${tbTopic.nameEn})`,
        topicName: tbTopic.nameEn,
        content,
      });

      for (let k = 0; k < spec.questionsPerPassage; k++) {
        const template = sourcePool[k % sourcePool.length] ?? SAMPLE_PRACTICE_EXAM_40.questions[0];
        questions.push({
          ...template,
          id: `sample_ex_${typeId}_${qNum}`,
          number: qNum,
          topic: tbTopic.nameEn,
          passageId: pid,
          prompt:
            typeId === 'reading_comprehension'
              ? `[Bài ${pIdx} · ${tbTopic.nameEn}] ${template.prompt}`
              : `Blank [${qNum}] (Bài ${pIdx} - ${tbTopic.nameEn}): Chọn phương án đúng cho chỗ trống [${qNum}].`,
        });
        qNum += 1;
      }
    }
  } else {
    const cogPattern: CognitiveLevel[] = Array.from({ length: spec.totalQuestions }, (_, i) =>
      i < spec.cognitiveTarget.nhan_biet
        ? 'nhan_biet'
        : i < spec.cognitiveTarget.nhan_biet + spec.cognitiveTarget.thong_hieu
        ? 'thong_hieu'
        : 'van_dung'
    );

    if (typeId === 'pronunciation') {
      questions = materializeMiniPool(
        `sample_ex_${typeId}`,
        PHONETICS_SEED_POOL,
        spec.totalQuestions,
        cogPattern,
        tbTopic.nameEn,
        'pronunciation'
      );
    } else if (typeId === 'communication') {
      questions = materializeMiniPool(
        `sample_ex_${typeId}`,
        COMMUNICATION_SEED_POOL,
        spec.totalQuestions,
        cogPattern,
        tbTopic.nameEn,
        'communication'
      );
    } else if (typeId === 'vocab_grammar') {
      const mixed12 = [...VOCAB_SEED_POOL.slice(0, 7), ...GRAMMAR_SEED_POOL.slice(0, 5)];
      questions = materializeMiniPool(
        `sample_ex_${typeId}`,
        mixed12,
        spec.totalQuestions,
        cogPattern,
        tbTopic.nameEn,
        'vocab_grammar'
      );
    } else {
      const sourcePool = SAMPLE_PRACTICE_EXAM_40.questions.filter((q) => q.exerciseType === typeId);
      questions = sourcePool.slice(0, spec.totalQuestions).map((template, idx) => ({
        ...template,
        id: `sample_ex_${typeId}_${idx + 1}`,
        number: idx + 1,
        topic: tbTopic.nameEn,
        cognitiveLevel: cogPattern[idx] || template.cognitiveLevel,
        passageId: undefined,
      }));
    }
  }

  const bundle: GeneratedQuizBundle = {
    id: `sample_ex_type_${typeId}_${textbookTopicId}`,
    mode: 'exercise_type',
    title: `Bài tập mẫu: ${spec.nameVi}`,
    subtitle: `Chủ đề: ${tbTopic.nameEn} (${tbTopic.nameVi}) · ${spec.totalQuestions} câu`,
    createdAt: new Date().toISOString(),
    isDemoSample: true,
    passages: passagesNeeded,
    questions,
    validation: {
      passed: true,
      attempts: 1,
      checkedAt: new Date().toISOString(),
      totalQuestions: questions.length,
      cognitiveCounts: { nhan_biet: 0, thong_hieu: 0, van_dung: 0 },
      strandCounts: { Language: 0, Reading: 0, Writing: 0 },
      answerDistribution: [0, 0, 0, 0],
      examBankComparisonNote: '',
      issues: [],
    },
    testedGrammarTargets: Array.from(new Set(questions.map((q) => q.knowledgeTarget))),
  };
  bundle.validation = validateQuizBundle(bundle);
  return bundle;
}
