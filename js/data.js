/*
 * Nội dung học: cấp độ + bài + câu.
 * Toàn bộ câu ví dụ được viết mới cho dự án này (không sao chép từ nguồn khác).
 * Mỗi câu: [chữ Hán, pinyin có dấu, nghĩa tiếng Việt]
 * Quy ước pinyin: mỗi chữ Hán = đúng một âm tiết (không dùng 儿化), 一/不 ghi theo biến điệu.
 */
(function (root) {
  'use strict';

  const LEVELS = [
    { id: 'hsk1', name: 'HSK 1', color: '#2f9e44', rate: 0.8, showMeaning: true, clauses: false,
      words: '~150 từ', desc: 'Câu ngắn 3–7 chữ: chào hỏi, gia đình, giờ giấc, ăn uống.',
      tip: 'Đọc chậm, hiện nghĩa sẵn. Gõ pinyin không dấu cũng được – hãy thử thêm số thanh (ni3 hao3) khi đã quen.' },
    { id: 'hsk2', name: 'HSK 2', color: '#1c7ed6', rate: 0.85, showMeaning: true, clauses: false,
      words: '~300 từ', desc: 'Câu 6–12 chữ: đi lại, thời tiết, sức khỏe, mua sắm.',
      tip: 'Chú ý bổ ngữ (得, 了) và lượng từ. Nghe trọn câu trước khi gõ.' },
    { id: 'hsk3', name: 'HSK 3', color: '#7048e8', rate: 0.9, showMeaning: false, clauses: true,
      words: '~600 từ', desc: 'Câu ghép có liên từ: 虽然…但是, 只要…就, câu 把/被.',
      tip: 'Nghĩa bị ẩn. Câu dài có thể nghe từng vế. Ưu tiên gõ chữ Hán.' },
    { id: 'hsk4', name: 'HSK 4', color: '#e67700', rate: 0.95, showMeaning: false, clauses: true,
      words: '~1200 từ', desc: 'Câu 12–20 chữ: công sở, xã hội, cấu trúc 无论/由于/不仅.',
      tip: 'Tốc độ gần tự nhiên. Tập ghi nhớ cả vế trước khi viết.' },
    { id: 'hsk5', name: 'HSK 5', color: '#d6336c', rate: 1.0, showMeaning: false, clauses: true,
      words: '~2500 từ', desc: 'Văn viết, báo chí: kinh tế, chính sách, môi trường.',
      tip: 'Nhiều từ Hán-Việt – đoán chữ qua âm Hán Việt rồi kiểm tra.' },
    { id: 'hsk6', name: 'HSK 6', color: '#c8411b', rate: 1.0, showMeaning: false, clauses: true,
      words: '~5000 từ', desc: 'Câu học thuật, thành ngữ, cấu trúc 与其…不如.',
      tip: 'Tốc độ chuẩn. Cố gắng chỉ nghe tối đa 2 lần.' }
  ];

  const LESSONS = [
    { id: 'hsk1-1', level: 'hsk1', title: 'Chào hỏi & làm quen', items: [
      ['你好！', 'Nǐ hǎo!', 'Xin chào!'],
      ['你叫什么名字？', 'Nǐ jiào shénme míngzi?', 'Bạn tên là gì?'],
      ['我叫李明。', 'Wǒ jiào Lǐ Míng.', 'Tôi tên là Lý Minh.'],
      ['很高兴认识你。', 'Hěn gāoxìng rènshi nǐ.', 'Rất vui được làm quen với bạn.'],
      ['你是哪国人？', 'Nǐ shì nǎ guó rén?', 'Bạn là người nước nào?'],
      ['我是越南人。', 'Wǒ shì Yuènán rén.', 'Tôi là người Việt Nam.'],
      ['谢谢你！', 'Xièxie nǐ!', 'Cảm ơn bạn!'],
      ['不客气。', 'Bú kèqi.', 'Không có gì.'],
      ['再见！', 'Zàijiàn!', 'Tạm biệt!']
    ] },
    { id: 'hsk1-2', level: 'hsk1', title: 'Gia đình', items: [
      ['你家有几口人？', 'Nǐ jiā yǒu jǐ kǒu rén?', 'Nhà bạn có mấy người?'],
      ['我家有四口人。', 'Wǒ jiā yǒu sì kǒu rén.', 'Nhà tôi có bốn người.'],
      ['这是我妈妈。', 'Zhè shì wǒ māma.', 'Đây là mẹ tôi.'],
      ['我爸爸是医生。', 'Wǒ bàba shì yīshēng.', 'Bố tôi là bác sĩ.'],
      ['她今年二十岁。', 'Tā jīnnián èrshí suì.', 'Năm nay cô ấy hai mươi tuổi.'],
      ['我有一个哥哥。', 'Wǒ yǒu yí ge gēge.', 'Tôi có một người anh trai.'],
      ['他们都是学生。', 'Tāmen dōu shì xuésheng.', 'Họ đều là học sinh.'],
      ['我的猫很小。', 'Wǒ de māo hěn xiǎo.', 'Con mèo của tôi rất nhỏ.']
    ] },
    { id: 'hsk1-3', level: 'hsk1', title: 'Giờ giấc & ăn uống', items: [
      ['现在几点？', 'Xiànzài jǐ diǎn?', 'Bây giờ là mấy giờ?'],
      ['现在八点。', 'Xiànzài bā diǎn.', 'Bây giờ là tám giờ.'],
      ['今天星期几？', 'Jīntiān xīngqī jǐ?', 'Hôm nay là thứ mấy?'],
      ['我想喝茶。', 'Wǒ xiǎng hē chá.', 'Tôi muốn uống trà.'],
      ['你喜欢吃米饭吗？', 'Nǐ xǐhuan chī mǐfàn ma?', 'Bạn có thích ăn cơm không?'],
      ['这个多少钱？', 'Zhège duōshao qián?', 'Cái này bao nhiêu tiền?'],
      ['明天我去商店。', 'Míngtiān wǒ qù shāngdiàn.', 'Ngày mai tôi đi cửa hàng.'],
      ['我们一起吃饭吧。', 'Wǒmen yìqǐ chīfàn ba.', 'Chúng ta cùng ăn cơm nhé.']
    ] },

    { id: 'hsk1-4', level: 'hsk1', title: 'Số đếm & mua đồ', items: [
      ['那本书多少钱？', 'Nà běn shū duōshao qián?', 'Quyển sách kia bao nhiêu tiền?'],
      ['一共二十五块。', 'Yígòng èrshíwǔ kuài.', 'Tổng cộng 25 tệ.'],
      ['我想买三个苹果。', 'Wǒ xiǎng mǎi sān gè píngguǒ.', 'Tôi muốn mua ba quả táo.'],
      ['你有几个孩子？', 'Nǐ yǒu jǐ gè háizi?', 'Bạn có mấy đứa con?'],
      ['他今年十八岁。', 'Tā jīnnián shíbā suì.', 'Năm nay cậu ấy 18 tuổi.'],
      ['太贵了，能便宜一点吗？', 'Tài guì le, néng piányi yìdiǎn ma?', 'Đắt quá, rẻ hơn một chút được không?'],
      ['我要两杯茶。', 'Wǒ yào liǎng bēi chá.', 'Tôi muốn hai cốc trà.'],
      ['商店在哪里？', 'Shāngdiàn zài nǎlǐ?', 'Cửa hàng ở đâu?']
    ] },

    { id: 'hsk1-5', level: 'hsk1', title: 'Trường học & bạn bè', items: [
      ['我是大学生。', 'Wǒ shì dàxuéshēng.', 'Tôi là sinh viên đại học.'],
      ['老师在教室里。', 'Lǎoshī zài jiàoshì lǐ.', 'Thầy giáo đang ở trong lớp học.'],
      ['你会说汉语吗？', 'Nǐ huì shuō Hànyǔ ma?', 'Bạn biết nói tiếng Trung không?'],
      ['我会一点。', 'Wǒ huì yìdiǎn.', 'Tôi biết một chút.'],
      ['这是我的朋友王小雨。', 'Zhè shì wǒ de péngyou Wáng Xiǎoyǔ.', 'Đây là bạn tôi, Vương Tiểu Vũ.'],
      ['她在看书。', 'Tā zài kàn shū.', 'Cô ấy đang đọc sách.'],
      ['我们明天一起去学校吧。', 'Wǒmen míngtiān yìqǐ qù xuéxiào ba.', 'Ngày mai chúng ta cùng đến trường nhé.'],
      ['这个字怎么读？', 'Zhège zì zěnme dú?', 'Chữ này đọc thế nào?']
    ] },

    { id: 'hsk2-1', level: 'hsk2', title: 'Đi lại & phương hướng', items: [
      ['火车站离这里远吗？', 'Huǒchēzhàn lí zhèlǐ yuǎn ma?', 'Ga tàu có xa đây không?'],
      ['不太远，走路十分钟。', 'Bú tài yuǎn, zǒulù shí fēnzhōng.', 'Không xa lắm, đi bộ mười phút.'],
      ['我每天坐公共汽车上班。', 'Wǒ měitiān zuò gōnggòng qìchē shàngbān.', 'Hằng ngày tôi đi xe buýt đi làm.'],
      ['机场在城市的东边。', 'Jīchǎng zài chéngshì de dōngbian.', 'Sân bay ở phía đông thành phố.'],
      ['你可以开车送我去吗？', 'Nǐ kěyǐ kāichē sòng wǒ qù ma?', 'Bạn có thể lái xe đưa tôi đi không?'],
      ['从这里往右走就到了。', 'Cóng zhèlǐ wǎng yòu zǒu jiù dào le.', 'Từ đây rẽ phải đi một đoạn là tới.']
    ] },
    { id: 'hsk2-2', level: 'hsk2', title: 'Thời tiết & sức khỏe', items: [
      ['今天比昨天冷。', 'Jīntiān bǐ zuótiān lěng.', 'Hôm nay lạnh hơn hôm qua.'],
      ['外面正在下雨呢。', 'Wàimiàn zhèngzài xià yǔ ne.', 'Bên ngoài đang mưa đấy.'],
      ['我身体不舒服，想休息一下。', 'Wǒ shēntǐ bù shūfu, xiǎng xiūxi yíxià.', 'Tôi thấy không khỏe, muốn nghỉ một chút.'],
      ['你应该多喝水。', 'Nǐ yīnggāi duō hē shuǐ.', 'Bạn nên uống nhiều nước.'],
      ['他每天早上跑步。', 'Tā měitiān zǎoshang pǎobù.', 'Sáng nào anh ấy cũng chạy bộ.'],
      ['医生说我没有问题。', 'Yīshēng shuō wǒ méiyǒu wèntí.', 'Bác sĩ nói tôi không có vấn đề gì.']
    ] },
    { id: 'hsk2-3', level: 'hsk2', title: 'Mua sắm & sở thích', items: [
      ['这件衣服有点贵。', 'Zhè jiàn yīfu yǒudiǎn guì.', 'Bộ quần áo này hơi đắt.'],
      ['我觉得红色的更漂亮。', 'Wǒ juéde hóngsè de gèng piàoliang.', 'Tôi thấy cái màu đỏ đẹp hơn.'],
      ['你唱歌唱得真好。', 'Nǐ chànggē chàng de zhēn hǎo.', 'Bạn hát hay thật.'],
      ['我已经学了两年汉语了。', 'Wǒ yǐjīng xué le liǎng nián Hànyǔ le.', 'Tôi đã học tiếng Trung được hai năm rồi.'],
      ['周末你打算做什么？', 'Zhōumò nǐ dǎsuàn zuò shénme?', 'Cuối tuần bạn định làm gì?'],
      ['我们去看电影吧。', 'Wǒmen qù kàn diànyǐng ba.', 'Chúng ta đi xem phim đi.']
    ] },

    { id: 'hsk2-4', level: 'hsk2', title: 'Ở nhà hàng', items: [
      ['服务员，请给我们菜单。', 'Fúwùyuán, qǐng gěi wǒmen càidān.', 'Phục vụ ơi, cho chúng tôi xin thực đơn.'],
      ['这个菜有点辣，但是很好吃。', 'Zhège cài yǒudiǎn là, dànshì hěn hǎochī.', 'Món này hơi cay nhưng rất ngon.'],
      ['我们一共点了五个菜。', 'Wǒmen yígòng diǎn le wǔ gè cài.', 'Chúng tôi gọi tổng cộng năm món.'],
      ['你喝咖啡还是喝茶？', 'Nǐ hē kāfēi háishi hē chá?', 'Bạn uống cà phê hay uống trà?'],
      ['请再给我一双筷子。', 'Qǐng zài gěi wǒ yì shuāng kuàizi.', 'Làm ơn cho tôi thêm một đôi đũa.'],
      ['我吃饱了，谢谢。', 'Wǒ chī bǎo le, xièxie.', 'Tôi no rồi, cảm ơn.'],
      ['这家饭馆的鱼做得特别好。', 'Zhè jiā fànguǎn de yú zuò de tèbié hǎo.', 'Món cá ở quán này làm đặc biệt ngon.'],
      ['可以用手机付钱吗？', 'Kěyǐ yòng shǒujī fù qián ma?', 'Có thể trả tiền bằng điện thoại không?']
    ] },

    { id: 'hsk2-5', level: 'hsk2', title: 'Kế hoạch & hẹn gặp', items: [
      ['你这个周末有空吗？', 'Nǐ zhège zhōumò yǒu kòng ma?', 'Cuối tuần này bạn có rảnh không?'],
      ['我们下午三点在门口见面吧。', 'Wǒmen xiàwǔ sān diǎn zài ménkǒu jiànmiàn ba.', 'Chúng ta gặp nhau ở cổng lúc ba giờ chiều nhé.'],
      ['对不起，我可能要晚到十分钟。', 'Duìbuqǐ, wǒ kěnéng yào wǎn dào shí fēnzhōng.', 'Xin lỗi, có thể tôi sẽ đến muộn mười phút.'],
      ['下个月我打算去北京旅游。', 'Xià gè yuè wǒ dǎsuàn qù Běijīng lǚyóu.', 'Tháng sau tôi định đi du lịch Bắc Kinh.'],
      ['你已经买好火车票了吗？', 'Nǐ yǐjīng mǎi hǎo huǒchē piào le ma?', 'Bạn đã mua vé tàu chưa?'],
      ['别忘了带护照。', 'Bié wàng le dài hùzhào.', 'Đừng quên mang hộ chiếu.'],
      ['如果明天下雨，我们就不去了。', 'Rúguǒ míngtiān xià yǔ, wǒmen jiù bú qù le.', 'Nếu mai trời mưa thì chúng ta không đi nữa.'],
      ['我给你打电话的时候，你在做什么？', 'Wǒ gěi nǐ dǎ diànhuà de shíhou, nǐ zài zuò shénme?', 'Lúc tôi gọi điện cho bạn, bạn đang làm gì?']
    ] },

    { id: 'hsk3-1', level: 'hsk3', title: 'Công việc & học tập', items: [
      ['我对这个工作很感兴趣。', 'Wǒ duì zhège gōngzuò hěn gǎn xìngqù.', 'Tôi rất hứng thú với công việc này.'],
      ['会议推迟到下午三点了。', 'Huìyì tuīchí dào xiàwǔ sān diǎn le.', 'Cuộc họp đã bị hoãn đến ba giờ chiều.'],
      ['只要你努力，就一定能成功。', 'Zhǐyào nǐ nǔlì, jiù yídìng néng chénggōng.', 'Chỉ cần bạn cố gắng thì nhất định sẽ thành công.'],
      ['老师让我们把作业写完。', 'Lǎoshī ràng wǒmen bǎ zuòyè xiě wán.', 'Thầy giáo bảo chúng tôi làm xong bài tập.'],
      ['这个问题比我想的简单。', 'Zhège wèntí bǐ wǒ xiǎng de jiǎndān.', 'Vấn đề này đơn giản hơn tôi nghĩ.'],
      ['我忘了带护照，只好回家拿。', 'Wǒ wàng le dài hùzhào, zhǐhǎo huí jiā ná.', 'Tôi quên mang hộ chiếu nên đành về nhà lấy.']
    ] },
    { id: 'hsk3-2', level: 'hsk3', title: 'Đời sống hằng ngày', items: [
      ['虽然天气不好，但是我们还是去了公园。', 'Suīrán tiānqì bù hǎo, dànshì wǒmen háishi qù le gōngyuán.', 'Tuy thời tiết không tốt nhưng chúng tôi vẫn đi công viên.'],
      ['冰箱里还有一些水果。', 'Bīngxiāng lǐ hái yǒu yìxiē shuǐguǒ.', 'Trong tủ lạnh vẫn còn ít hoa quả.'],
      ['你先洗手，然后再吃饭。', 'Nǐ xiān xǐ shǒu, ránhòu zài chīfàn.', 'Con rửa tay trước rồi hãy ăn cơm.'],
      ['我的手机被弟弟拿走了。', 'Wǒ de shǒujī bèi dìdi ná zǒu le.', 'Điện thoại của tôi bị em trai lấy mất rồi.'],
      ['这家饭馆的菜又便宜又好吃。', 'Zhè jiā fànguǎn de cài yòu piányi yòu hǎochī.', 'Món ăn ở quán này vừa rẻ vừa ngon.'],
      ['他越来越喜欢中国文化了。', 'Tā yuè lái yuè xǐhuan Zhōngguó wénhuà le.', 'Anh ấy ngày càng thích văn hóa Trung Quốc.']
    ] },

    { id: 'hsk3-3', level: 'hsk3', title: 'Du lịch & giao thông', items: [
      ['虽然路上有点堵，但是我们还是准时到了。', 'Suīrán lùshang yǒudiǎn dǔ, dànshì wǒmen háishi zhǔnshí dào le.', 'Tuy đường hơi tắc nhưng chúng tôi vẫn đến đúng giờ.'],
      ['坐地铁比坐出租车方便多了。', 'Zuò dìtiě bǐ zuò chūzūchē fāngbiàn duō le.', 'Đi tàu điện ngầm tiện hơn đi taxi nhiều.'],
      ['我把行李箱放在酒店了。', 'Wǒ bǎ xínglixiāng fàng zài jiǔdiàn le.', 'Tôi để vali ở khách sạn rồi.'],
      ['请问，去机场应该在哪一站下车？', 'Qǐngwèn, qù jīchǎng yīnggāi zài nǎ yí zhàn xià chē?', 'Xin hỏi, đi sân bay thì nên xuống ở ga nào?'],
      ['只要天气好，我们就去爬山。', 'Zhǐyào tiānqì hǎo, wǒmen jiù qù pá shān.', 'Chỉ cần trời đẹp là chúng ta đi leo núi.'],
      ['这次旅行让我留下了很深的印象。', 'Zhè cì lǚxíng ràng wǒ liúxià le hěn shēn de yìnxiàng.', 'Chuyến đi này để lại cho tôi ấn tượng rất sâu sắc.'],
      ['飞机起飞以前，请关上手机。', 'Fēijī qǐfēi yǐqián, qǐng guānshàng shǒujī.', 'Trước khi máy bay cất cánh, xin hãy tắt điện thoại.'],
      ['我的护照被小偷偷走了。', 'Wǒ de hùzhào bèi xiǎotōu tōu zǒu le.', 'Hộ chiếu của tôi bị kẻ trộm lấy mất rồi.']
    ] },

    { id: 'hsk3-4', level: 'hsk3', title: 'Cảm xúc & quan hệ', items: [
      ['听到这个消息，她高兴得跳了起来。', 'Tīngdào zhège xiāoxi, tā gāoxìng de tiào le qǐlai.', 'Nghe tin này, cô ấy vui đến nhảy cẫng lên.'],
      ['你为什么不高兴？是不是有什么事？', 'Nǐ wèishénme bù gāoxìng? Shì bu shì yǒu shénme shì?', 'Sao bạn không vui? Có chuyện gì phải không?'],
      ['我跟他认识十多年了。', 'Wǒ gēn tā rènshi shí duō nián le.', 'Tôi quen anh ấy hơn mười năm rồi.'],
      ['别担心，一切都会好起来的。', 'Bié dānxīn, yíqiè dōu huì hǎo qǐlai de.', 'Đừng lo, mọi chuyện rồi sẽ ổn thôi.'],
      ['他对每个人都很热情。', 'Tā duì měi gè rén dōu hěn rèqíng.', 'Anh ấy nhiệt tình với tất cả mọi người.'],
      ['我越来越喜欢这个城市了。', 'Wǒ yuè lái yuè xǐhuan zhège chéngshì le.', 'Tôi ngày càng thích thành phố này.'],
      ['要是你需要帮助，就给我打电话。', 'Yàoshi nǐ xūyào bāngzhù, jiù gěi wǒ dǎ diànhuà.', 'Nếu bạn cần giúp đỡ thì cứ gọi điện cho tôi.'],
      ['我们吵架以后，他一直没跟我说话。', 'Wǒmen chǎojià yǐhòu, tā yìzhí méi gēn wǒ shuōhuà.', 'Sau khi chúng tôi cãi nhau, anh ấy cứ không nói chuyện với tôi.']
    ] },

    { id: 'hsk4-1', level: 'hsk4', title: 'Công sở', items: [
      ['随着经济的发展，人们的生活水平提高了。', 'Suízhe jīngjì de fāzhǎn, rénmen de shēnghuó shuǐpíng tígāo le.', 'Cùng với sự phát triển kinh tế, mức sống của người dân đã được nâng cao.'],
      ['无论遇到什么困难，他都不会放弃。', 'Wúlùn yùdào shénme kùnnan, tā dōu bú huì fàngqì.', 'Dù gặp khó khăn gì, anh ấy cũng sẽ không bỏ cuộc.'],
      ['这次出差的机会对我来说非常重要。', 'Zhè cì chūchāi de jīhuì duì wǒ lái shuō fēicháng zhòngyào.', 'Cơ hội đi công tác lần này rất quan trọng đối với tôi.'],
      ['请把你的意见整理一下，明天交给我。', 'Qǐng bǎ nǐ de yìjiàn zhěnglǐ yíxià, míngtiān jiāo gěi wǒ.', 'Hãy sắp xếp lại ý kiến của bạn, ngày mai nộp cho tôi.'],
      ['由于堵车，我们错过了航班。', 'Yóuyú dǔchē, wǒmen cuòguò le hángbān.', 'Do tắc đường, chúng tôi đã lỡ chuyến bay.'],
      ['他不仅会说汉语，而且还会说日语。', 'Tā bùjǐn huì shuō Hànyǔ, érqiě hái huì shuō Rìyǔ.', 'Anh ấy không những biết nói tiếng Trung mà còn biết nói tiếng Nhật.']
    ] },
    { id: 'hsk4-2', level: 'hsk4', title: 'Con người & xã hội', items: [
      ['适当的运动可以减少压力。', 'Shìdàng de yùndòng kěyǐ jiǎnshǎo yālì.', 'Vận động vừa phải có thể giảm căng thẳng.'],
      ['我们应该互相理解、互相帮助。', 'Wǒmen yīnggāi hùxiāng lǐjiě, hùxiāng bāngzhù.', 'Chúng ta nên hiểu và giúp đỡ lẫn nhau.'],
      ['这篇文章的内容很丰富。', 'Zhè piān wénzhāng de nèiróng hěn fēngfù.', 'Nội dung bài viết này rất phong phú.'],
      ['如果你有任何问题，可以随时联系我。', 'Rúguǒ nǐ yǒu rènhé wèntí, kěyǐ suíshí liánxì wǒ.', 'Nếu bạn có bất kỳ vấn đề gì, có thể liên hệ tôi bất cứ lúc nào.'],
      ['他的性格很活泼，大家都很喜欢他。', 'Tā de xìnggé hěn huópō, dàjiā dōu hěn xǐhuan tā.', 'Tính cách anh ấy rất hoạt bát, ai cũng quý anh ấy.']
    ] },

    { id: 'hsk4-3', level: 'hsk4', title: 'Sức khỏe & lối sống', items: [
      ['医生建议我少吃油腻的食物，多运动。', 'Yīshēng jiànyì wǒ shǎo chī yóunì de shíwù, duō yùndòng.', 'Bác sĩ khuyên tôi ăn ít đồ dầu mỡ, vận động nhiều hơn.'],
      ['长时间看电脑对眼睛不好。', 'Cháng shíjiān kàn diànnǎo duì yǎnjing bù hǎo.', 'Nhìn máy tính lâu không tốt cho mắt.'],
      ['保持良好的心情也是健康的重要部分。', 'Bǎochí liánghǎo de xīnqíng yě shì jiànkāng de zhòngyào bùfen.', 'Giữ tâm trạng tốt cũng là một phần quan trọng của sức khỏe.'],
      ['自从开始跑步，我的睡眠质量提高了不少。', 'Zìcóng kāishǐ pǎobù, wǒ de shuìmián zhìliàng tígāo le bù shǎo.', 'Từ khi bắt đầu chạy bộ, chất lượng giấc ngủ của tôi cải thiện đáng kể.'],
      ['他因为工作压力太大，经常失眠。', 'Tā yīnwèi gōngzuò yālì tài dà, jīngcháng shīmián.', 'Vì áp lực công việc quá lớn, anh ấy thường mất ngủ.'],
      ['吸烟不仅害自己，而且影响别人。', 'Xīyān bùjǐn hài zìjǐ, érqiě yǐngxiǎng biérén.', 'Hút thuốc không chỉ hại bản thân mà còn ảnh hưởng người khác.'],
      ['按时吃饭比吃什么更重要。', 'Ànshí chīfàn bǐ chī shénme gèng zhòngyào.', 'Ăn đúng giờ còn quan trọng hơn ăn gì.'],
      ['感冒的时候应该多喝水，多休息。', 'Gǎnmào de shíhou yīnggāi duō hē shuǐ, duō xiūxi.', 'Khi bị cảm nên uống nhiều nước, nghỉ ngơi nhiều.']
    ] },

    { id: 'hsk4-4', level: 'hsk4', title: 'Mạng & công nghệ', items: [
      ['现在很多人习惯在网上购物。', 'Xiànzài hěn duō rén xíguàn zài wǎngshàng gòuwù.', 'Bây giờ nhiều người quen mua sắm trên mạng.'],
      ['手机虽然方便，但是也让人越来越离不开它。', 'Shǒujī suīrán fāngbiàn, dànshì yě ràng rén yuè lái yuè lí bu kāi tā.', 'Điện thoại tuy tiện lợi nhưng cũng khiến người ta ngày càng không rời được nó.'],
      ['请把文件发到我的电子邮箱里。', 'Qǐng bǎ wénjiàn fā dào wǒ de diànzǐ yóuxiāng lǐ.', 'Hãy gửi tài liệu vào hộp thư điện tử của tôi.'],
      ['网速太慢了，视频一直打不开。', 'Wǎngsù tài màn le, shìpín yìzhí dǎ bu kāi.', 'Mạng chậm quá, video mãi không mở được.'],
      ['你最好定期修改密码，以免账号被盗。', 'Nǐ zuìhǎo dìngqī xiūgǎi mìmǎ, yǐmiǎn zhànghào bèi dào.', 'Tốt nhất bạn nên đổi mật khẩu định kỳ để tránh bị đánh cắp tài khoản.'],
      ['这个软件可以帮助我们提高学习效率。', 'Zhège ruǎnjiàn kěyǐ bāngzhù wǒmen tígāo xuéxí xiàolǜ.', 'Phần mềm này có thể giúp chúng ta nâng cao hiệu quả học tập.'],
      ['他在网上认识了一个外国朋友。', 'Tā zài wǎngshàng rènshi le yí gè wàiguó péngyou.', 'Anh ấy quen một người bạn nước ngoài trên mạng.'],
      ['无论走到哪里，我都会带着充电器。', 'Wúlùn zǒu dào nǎlǐ, wǒ dōu huì dài zhe chōngdiànqì.', 'Dù đi đến đâu, tôi cũng mang theo cục sạc.']
    ] },

    { id: 'hsk5-1', level: 'hsk5', title: 'Kinh tế & môi trường', items: [
      ['面对激烈的竞争，企业必须不断创新。', 'Miànduì jīliè de jìngzhēng, qǐyè bìxū búduàn chuàngxīn.', 'Đối mặt với cạnh tranh gay gắt, doanh nghiệp phải không ngừng đổi mới.'],
      ['这项政策对当地居民产生了深远的影响。', 'Zhè xiàng zhèngcè duì dāngdì jūmín chǎnshēng le shēnyuǎn de yǐngxiǎng.', 'Chính sách này đã tạo ra ảnh hưởng sâu rộng đối với cư dân địa phương.'],
      ['他把失败当作宝贵的经验。', 'Tā bǎ shībài dàngzuò bǎoguì de jīngyàn.', 'Anh ấy coi thất bại là kinh nghiệm quý báu.'],
      ['保护环境是每个人的责任。', 'Bǎohù huánjìng shì měi ge rén de zérèn.', 'Bảo vệ môi trường là trách nhiệm của mỗi người.'],
      ['尽管条件有限，他们依然完成了任务。', 'Jǐnguǎn tiáojiàn yǒuxiàn, tāmen yīrán wánchéng le rènwù.', 'Mặc dù điều kiện có hạn, họ vẫn hoàn thành nhiệm vụ.'],
      ['网络给我们的生活带来了很多便利。', 'Wǎngluò gěi wǒmen de shēnghuó dài lái le hěn duō biànlì.', 'Internet đã mang lại nhiều tiện lợi cho cuộc sống của chúng ta.']
    ] },
    { id: 'hsk5-2', level: 'hsk5', title: 'Công việc & văn hóa', items: [
      ['他在会议上发表了自己的看法。', 'Tā zài huìyì shang fābiǎo le zìjǐ de kànfǎ.', 'Anh ấy đã phát biểu quan điểm của mình trong cuộc họp.'],
      ['这家公司的产品质量一直很稳定。', 'Zhè jiā gōngsī de chǎnpǐn zhìliàng yìzhí hěn wěndìng.', 'Chất lượng sản phẩm của công ty này luôn ổn định.'],
      ['我们要学会合理地安排时间。', 'Wǒmen yào xuéhuì hélǐ de ānpái shíjiān.', 'Chúng ta phải học cách sắp xếp thời gian hợp lý.'],
      ['这本小说描写了一个普通家庭的故事。', 'Zhè běn xiǎoshuō miáoxiě le yí ge pǔtōng jiātíng de gùshi.', 'Cuốn tiểu thuyết này kể câu chuyện của một gia đình bình thường.'],
      ['据统计，参加活动的人数超过了一万。', 'Jù tǒngjì, cānjiā huódòng de rénshù chāoguò le yí wàn.', 'Theo thống kê, số người tham gia hoạt động đã vượt quá mười nghìn.']
    ] },

    { id: 'hsk5-3', level: 'hsk5', title: 'Giáo dục & gia đình', items: [
      ['父母的言行对孩子的成长有着深远的影响。', 'Fùmǔ de yánxíng duì háizi de chéngzhǎng yǒu zhe shēnyuǎn de yǐngxiǎng.', 'Lời nói và việc làm của cha mẹ ảnh hưởng sâu xa đến sự trưởng thành của con cái.'],
      ['培养孩子的独立能力比提高分数更重要。', 'Péiyǎng háizi de dúlì nénglì bǐ tígāo fēnshù gèng zhòngyào.', 'Bồi dưỡng khả năng tự lập cho con quan trọng hơn nâng điểm số.'],
      ['随着生活节奏加快，人们陪伴家人的时间越来越少。', 'Suízhe shēnghuó jiézòu jiākuài, rénmen péibàn jiārén de shíjiān yuè lái yuè shǎo.', 'Nhịp sống nhanh hơn khiến thời gian người ta ở bên gia đình ngày càng ít.'],
      ['老师耐心地鼓励每一个学生发表自己的看法。', 'Lǎoshī nàixīn de gǔlì měi yí gè xuésheng fābiǎo zìjǐ de kànfǎ.', 'Thầy giáo kiên nhẫn khuyến khích từng học sinh bày tỏ quan điểm của mình.'],
      ['他从小就养成了每天阅读的好习惯。', 'Tā cóngxiǎo jiù yǎngchéng le měitiān yuèdú de hǎo xíguàn.', 'Từ nhỏ cậu ấy đã có thói quen tốt là đọc sách mỗi ngày.'],
      ['教育的目的不只是传授知识，更是培养人格。', 'Jiàoyù de mùdì bù zhǐ shì chuánshòu zhīshi, gèng shì péiyǎng réngé.', 'Mục đích của giáo dục không chỉ là truyền thụ kiến thức mà còn là bồi dưỡng nhân cách.'],
      ['面对孩子的错误，批评不如耐心引导。', 'Miànduì háizi de cuòwù, pīpíng bùrú nàixīn yǐndǎo.', 'Trước lỗi lầm của con, phê bình không bằng kiên nhẫn hướng dẫn.'],
      ['越来越多的年轻人选择出国留学。', 'Yuè lái yuè duō de niánqīngrén xuǎnzé chūguó liúxué.', 'Ngày càng nhiều người trẻ chọn đi du học.']
    ] },

    { id: 'hsk5-4', level: 'hsk5', title: 'Truyền thông & đô thị', items: [
      ['这条新闻在网上引起了广泛的讨论。', 'Zhè tiáo xīnwén zài wǎngshàng yǐnqǐ le guǎngfàn de tǎolùn.', 'Tin tức này gây ra cuộc thảo luận rộng rãi trên mạng.'],
      ['城市交通拥挤的问题一直没有得到解决。', 'Chéngshì jiāotōng yōngjǐ de wèntí yìzhí méiyǒu dédào jiějué.', 'Vấn đề ùn tắc giao thông đô thị vẫn chưa được giải quyết.'],
      ['政府计划在郊区修建更多的公园。', 'Zhèngfǔ jìhuà zài jiāoqū xiūjiàn gèng duō de gōngyuán.', 'Chính phủ dự định xây thêm nhiều công viên ở ngoại ô.'],
      ['我们不能轻易相信未经证实的消息。', 'Wǒmen bù néng qīngyì xiāngxìn wèi jīng zhèngshí de xiāoxi.', 'Chúng ta không thể dễ dàng tin những tin tức chưa được kiểm chứng.'],
      ['房价上涨使很多年轻人买不起房子。', 'Fángjià shàngzhǎng shǐ hěn duō niánqīngrén mǎi bu qǐ fángzi.', 'Giá nhà tăng khiến nhiều người trẻ không mua nổi nhà.'],
      ['记者在现场采访了几位目击者。', 'Jìzhě zài xiànchǎng cǎifǎng le jǐ wèi mùjīzhě.', 'Phóng viên đã phỏng vấn vài nhân chứng tại hiện trường.'],
      ['这座古老的城市保留了许多传统建筑。', 'Zhè zuò gǔlǎo de chéngshì bǎoliú le xǔduō chuántǒng jiànzhù.', 'Thành phố cổ này còn giữ lại nhiều kiến trúc truyền thống.'],
      ['广告往往夸大产品的效果，消费者应该理性判断。', 'Guǎnggào wǎngwǎng kuādà chǎnpǐn de xiàoguǒ, xiāofèizhě yīnggāi lǐxìng pànduàn.', 'Quảng cáo thường phóng đại hiệu quả sản phẩm, người tiêu dùng nên phán đoán một cách lý trí.']
    ] },

    { id: 'hsk6-1', level: 'hsk6', title: 'Xã hội & khoa học', items: [
      ['这一现象引起了社会各界的广泛关注。', 'Zhè yí xiànxiàng yǐnqǐ le shèhuì gèjiè de guǎngfàn guānzhù.', 'Hiện tượng này đã thu hút sự quan tâm rộng rãi của các giới trong xã hội.'],
      ['科技的进步在很大程度上改变了人类的思维方式。', 'Kējì de jìnbù zài hěn dà chéngdù shang gǎibiàn le rénlèi de sīwéi fāngshì.', 'Tiến bộ khoa học công nghệ đã thay đổi phần lớn cách tư duy của con người.'],
      ['他凭借坚定的信念克服了重重困难。', 'Tā píngjiè jiāndìng de xìnniàn kèfú le chóngchóng kùnnan.', 'Nhờ niềm tin vững chắc, anh ấy đã vượt qua muôn vàn khó khăn.'],
      ['双方经过反复协商，终于达成了共识。', 'Shuāngfāng jīngguò fǎnfù xiéshāng, zhōngyú dáchéng le gòngshí.', 'Sau nhiều lần thương lượng, hai bên cuối cùng đã đạt được đồng thuận.'],
      ['城市化进程给传统文化的传承带来了挑战。', 'Chéngshìhuà jìnchéng gěi chuántǒng wénhuà de chuánchéng dài lái le tiǎozhàn.', 'Quá trình đô thị hóa đặt ra thách thức cho việc kế thừa văn hóa truyền thống.'],
      ['这项研究为解决能源危机提供了新的思路。', 'Zhè xiàng yánjiū wèi jiějué néngyuán wēijī tígōng le xīn de sīlù.', 'Nghiên cứu này mở ra hướng đi mới để giải quyết khủng hoảng năng lượng.']
    ] },
    { id: 'hsk6-2', level: 'hsk6', title: 'Tính cách & quan niệm', items: [
      ['他做事一向严谨，从不敷衍了事。', 'Tā zuòshì yíxiàng yánjǐn, cóng bù fūyǎn liǎoshì.', 'Anh ấy làm việc luôn cẩn trọng, chưa bao giờ làm qua loa cho xong chuyện.'],
      ['面对突如其来的变故，她表现得十分镇定。', 'Miànduì tūrúqílái de biàngù, tā biǎoxiàn de shífēn zhèndìng.', 'Đối mặt với biến cố bất ngờ, cô ấy tỏ ra vô cùng bình tĩnh.'],
      ['这部作品深刻地揭示了人性的复杂。', 'Zhè bù zuòpǐn shēnkè de jiēshì le rénxìng de fùzá.', 'Tác phẩm này đã phản ánh sâu sắc sự phức tạp của nhân tính.'],
      ['与其抱怨环境，不如努力改变自己。', 'Yǔqí bàoyuàn huánjìng, bùrú nǔlì gǎibiàn zìjǐ.', 'Thay vì phàn nàn về hoàn cảnh, chi bằng cố gắng thay đổi bản thân.'],
      ['可持续发展已成为全球的共同目标。', 'Kě chíxù fāzhǎn yǐ chéngwéi quánqiú de gòngtóng mùbiāo.', 'Phát triển bền vững đã trở thành mục tiêu chung của toàn cầu.']
    ] },

    { id: 'hsk6-3', level: 'hsk6', title: 'Lịch sử & văn hóa', items: [
      ['这座寺庙历经千年风雨，依然保存完好。', 'Zhè zuò sìmiào lìjīng qiān nián fēngyǔ, yīrán bǎocún wánhǎo.', 'Ngôi chùa này trải qua nghìn năm mưa gió mà vẫn được bảo tồn nguyên vẹn.'],
      ['书法不仅是一门艺术，更体现了书写者的修养。', 'Shūfǎ bùjǐn shì yì mén yìshù, gèng tǐxiàn le shūxiězhě de xiūyǎng.', 'Thư pháp không chỉ là một môn nghệ thuật mà còn thể hiện sự tu dưỡng của người viết.'],
      ['丝绸之路促进了东西方文明的交流。', 'Sīchóu zhī lù cùjìn le dōngxīfāng wénmíng de jiāoliú.', 'Con đường tơ lụa thúc đẩy giao lưu giữa văn minh phương Đông và phương Tây.'],
      ['许多传统节日的习俗正在逐渐淡化。', 'Xǔduō chuántǒng jiérì de xísú zhèngzài zhújiàn dànhuà.', 'Phong tục của nhiều lễ hội truyền thống đang dần phai nhạt.'],
      ['考古学家在遗址中发现了大量珍贵的文物。', 'Kǎogǔxuéjiā zài yízhǐ zhōng fāxiàn le dàliàng zhēnguì de wénwù.', 'Các nhà khảo cổ đã phát hiện một lượng lớn cổ vật quý giá tại di chỉ.'],
      ['历史是一面镜子，可以照出现在和未来。', 'Lìshǐ shì yí miàn jìngzi, kěyǐ zhào chū xiànzài hé wèilái.', 'Lịch sử là một tấm gương, có thể soi rọi hiện tại và tương lai.'],
      ['只有尊重不同的文化，才能实现真正的交流。', 'Zhǐyǒu zūnzhòng bùtóng de wénhuà, cái néng shíxiàn zhēnzhèng de jiāoliú.', 'Chỉ khi tôn trọng các nền văn hóa khác nhau mới có thể giao lưu thực sự.'],
      ['这部小说以清朝末年为背景，描写了一个家族的兴衰。', 'Zhè bù xiǎoshuō yǐ Qīngcháo mònián wéi bèijǐng, miáoxiě le yí gè jiāzú de xīngshuāi.', 'Cuốn tiểu thuyết lấy bối cảnh cuối triều Thanh, miêu tả sự thịnh suy của một gia tộc.']
    ] },

    { id: 'hsk6-4', level: 'hsk6', title: 'Thành ngữ & triết lý', items: [
      ['学习如逆水行舟，不进则退。', 'Xuéxí rú nìshuǐ xíng zhōu, bú jìn zé tuì.', 'Học như thuyền đi ngược nước, không tiến ắt sẽ lùi.'],
      ['他做事总是半途而废，很难取得成功。', "Tā zuòshì zǒngshì bàntú'érfèi, hěn nán qǔdé chénggōng.", 'Anh ta làm gì cũng bỏ dở nửa chừng, khó mà thành công.'],
      ['失败乃成功之母，关键在于从中吸取教训。', 'Shībài nǎi chénggōng zhī mǔ, guānjiàn zàiyú cóng zhōng xīqǔ jiàoxùn.', 'Thất bại là mẹ thành công, quan trọng là rút ra bài học từ đó.'],
      ['这个计划看似完美，实则漏洞百出。', 'Zhège jìhuà kànsì wánměi, shízé lòudòng bǎichū.', 'Kế hoạch này nhìn có vẻ hoàn hảo nhưng thực ra đầy lỗ hổng.'],
      ['人们常说，机会总是留给有准备的人。', 'Rénmen cháng shuō, jīhuì zǒngshì liú gěi yǒu zhǔnbèi de rén.', 'Người ta thường nói, cơ hội luôn dành cho người có chuẩn bị.'],
      ['我们不应该以貌取人，而应该看重一个人的品德。', 'Wǒmen bù yīnggāi yǐmàoqǔrén, ér yīnggāi kànzhòng yí gè rén de pǐndé.', 'Không nên trông mặt mà bắt hình dong, mà nên coi trọng phẩm chất của một người.'],
      ['欲速则不达，做任何事都需要循序渐进。', 'Yù sù zé bù dá, zuò rènhé shì dōu xūyào xúnxù jiànjìn.', 'Dục tốc bất đạt, làm việc gì cũng cần tuần tự từng bước.'],
      ['在困难面前，他始终保持着乐观的心态。', 'Zài kùnnan miànqián, tā shǐzhōng bǎochí zhe lèguān de xīntài.', 'Trước khó khăn, anh ấy luôn giữ thái độ lạc quan.']
    ] }
  ];

  const ZhData = { LEVELS, LESSONS };
  if (typeof module === 'object' && module.exports) module.exports = ZhData;
  else root.ZhData = ZhData;
})(this);
