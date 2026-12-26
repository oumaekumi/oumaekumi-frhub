const publisher='https://mlp.fltrp.com/wys/bookstore/SeriesDetail?LanguageId=4&id=31',
  fourth='https://mlp.fltrp.com/wys/bookstore/detail?id=2054&mid=',
  b2book='https://www.hachettefle.com/livre/cosmopolite-4-livre-de-leleve-b2-9782015135601/',
  cbook='https://www.hachettefle.com/livres-collections-cosmopolite-5/',
  framework='https://www.coe.int/en/web/common-European-framework-reference-languages/table-1-cefr-3.3-common-reference-levels-global-scale',
  neea='https://delf-dalf.neea.cn/', examIntro=neea+'xhtml1/folder/1507/1931-1.htm',
  scoring='https://www.institutfrancais.es/examenes-oficiales/examenes-delf-dalf/delf-dalf/',
  fei='https://www.france-education-international.fr/diplome/',
  samples=levels.map((l,i)=>fei+(i<4?'delf-tout-public/niveau-'+l.toLowerCase()+'/exemples-sujets':i===4?'dalf/exemples-sujets':'dalf/dalf-c2-exemples-de-sujets')+'?langue=fr');
const guide=[
  ['《你好！法语》1',publisher,'从字母、语音和礼貌用语开始。能听懂慢速问候，用简短句子介绍自己、买东西和问路。','把课文听两遍，第二次圈出连读。关书录一段自我介绍，再把它写成给新同学的消息。','填个人信息表，写短消息。准备自我介绍、提问和模拟购物。'],
  ['《你好！法语》2',publisher,'处理短途出行、购物、看病和邀请。能用几句话讲述过去的经历和未来的打算。','每学完一课，换掉人物和时间重说一遍。把口头回答改成一封邀请或致谢短信。','练习讲述经历及回信。口试准备短独白，并和搭档完成一次日常交流。'],
  ['《你好！法语》3、4',fourth,'听懂熟悉议题的要点。能叙述一次意外、给出建议，并对公共话题表达有理由的观点。','用过去时复述新闻，再补充一个观点和一个反例。把录音改写成有开头和结尾的短文。','练习写连贯的个人观点，区分背景和事件，再用口头陈述回应追问。'],
  ['Cosmopolite 4',b2book,'阅读有立场的文章，比较方案的利弊。在讨论中能提供论据，回应不同意见。','选同一话题的两篇报道，圈出让步和转折。写一封有明确诉求的正式信，再脱稿申辩。','围绕议题组织论证、写正式信或评论。口试先陈述，再练习回应质疑。'],
  ['Cosmopolite 5 · C1',cbook,'理解长篇材料和隐含立场。能准确转述多方观点，根据场合灵活调整用词。','做两栏来源笔记，按共同议题合并。分别写客观综述和个人论证，请老师标出混入综述的个人判断。','重点练多文档综述、议论文、口头报告和讨论。综述要重组来源并保持中立。'],
  ['Cosmopolite 5 · C2',cbook,'整合复杂的听读材料，辨析语气、修辞与言外之意。在追问中准确重述和辩护。','把同一议题分别讲给普通听众与业内人士。用录音检查细节和语域，拿书面作品请熟练使用者点评。','听完长材料后做转述、个人阐释与辩论。阅读多份材料后按指定身份完成长文。']
];
const library=[
  ['教材','A1–B1','外研社 · 《你好！法语》','按册选学生用书和练习册。优先买同一版次，并核对配套音频。',publisher],
  ['教材','B1','第 4 册 · 第二版','出版社说明本册仍属 B1，内含六个单元、24 课及两套仿真题。',fourth],
  ['教材','A1–B1','外研社 · 册次与等级','核对前 3 册和 A1、A2、B1 的对应关系，了解中文版的改编方式。','https://mlp.fltrp.com/wys/bookstore/special?LanguageId=4&SeriesId=&id=27'],
  ['教材','B2','Hachette · Cosmopolite 4','从带中文讲解的教材过渡到法语原版。重点做辩论与正式写作任务。',b2book],
  ['教材','C1–C2','Hachette · Cosmopolite 5','查找高级学生用书与强化练习册，按专题做综合听读和写作。',cbook],
  ['教材','C1–C2','Didier · Le DALF 100 % réussite','用作补充题型训练。版本较早，考试要求以当前官方样题为准。','https://didierfle.com/produit/le-dalf-c1-c2-100-reussite-edition-2016-2017-livre-didierfle-app/'],
  ['听读','A1','TV5MONDE · Première classe','从问候、数字、点餐等主题入手，先看短片，再做互动理解练习。','https://apprendre.tv5monde.com/en/exercices/premiere-classe'],
  ['听读','A1–B2','TV5MONDE · 分级视频','按级别找一段未看过的法语视频，首遍抓主题，第二遍对照字幕找依据。','https://apprendre.tv5monde.com/fr'],
  ['听读','B1–C2','RFI · Journal en français facile','挑一条新闻，听后用三句话概括，再对照文字稿检查数字和转述。','https://francaisfacile.rfi.fr/fr/'],
  ['考级','A1–C2','欧洲委员会 · CEFR 能力总表','对照每一级可以完成的任务。CEFR 描述语言能力，具体考试另有题型和评分规则。',framework],
  ['考级','A1–C2','中国教育考试网 · 考试介绍','确认成人版、青少版与少儿版的适用范围，了解文凭和考试结构。',examIntro],
  ['考级','A1–C2','中国教育考试网 · 报名公告','查看中国大陆场次和考点，日期、费用、证件要求以当期公告为准。',neea],
  ['考级','A1–C2','Institut français · 评分规则','查看合格分数和单项最低分。页面语言为西班牙语。',scoring],
  ...levels.map((l,i)=>['考级',l,(i<4?'DELF ':'DALF ')+l+' · 官方样题','France Éducation international 提供样卷、听力或评分材料。先独立作答，再核对答案。',samples[i]])
];
