// Compact local names for the map. Match by country and province, never by IP.
(() => {
  'use strict';
  const names = new Map(), unique = new Map();
  const fold = value => value.toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f\s.'’ʼ‧·_-]/g,'');
  function add(area, pairs, mainland = false) {
    const group = new Map();
    names.set(area,group);
    for (const pair of pairs.split(/\s+/)) {
      const [keys,label] = pair.split('=');
      group.set(label,label);
      for (const key of keys.split('/')) {
        group.set(key,label);
        // Leave homophones unresolved when the provider omitted the province.
        if (mainland) unique.set(key,unique.has(key) && unique.get(key)!==label ? null : label);
      }
    }
  }
  const cn = (region,pairs) => add('CN-'+region,pairs,true);
  cn('BJ','beijing/peking=北京 haidian=海淀 chaoyang=朝阳 daxing=大兴 changping=昌平 shunyi=顺义 tongzhou=通州');
  cn('TJ','tianjin/tientsin=天津 binhai=滨海');
  cn('HE','shijiazhuang=石家庄 tangshan=唐山 qinhuangdao=秦皇岛 handan=邯郸 xingtai=邢台 baoding=保定 zhangjiakou=张家口 chengde=承德 cangzhou=沧州 langfang=廊坊 hengshui=衡水 xiongan=雄安');
  cn('SX','taiyuan=太原 datong=大同 yangquan=阳泉 changzhi=长治 jincheng=晋城 shuozhou=朔州 jinzhong=晋中 yuncheng=运城 xinzhou=忻州 linfen=临汾 luliang/lvliang=吕梁');
  cn('NM','hohhot/huhehaote/huhhot=呼和浩特 baotou=包头 wuhai=乌海 chifeng=赤峰 tongliao=通辽 ordos/eerduosi=鄂尔多斯 hulunbuir/hulunbeier=呼伦贝尔 bayannur/bayannaoer=巴彦淖尔 ulanqub/wulanchabu/ulanqab=乌兰察布 hinggan/xingan=兴安盟 xilingol/xilinguole=锡林郭勒盟 alxa/alashan=阿拉善盟');
  cn('LN','shenyang=沈阳 dalian=大连 anshan=鞍山 fushun=抚顺 benxi=本溪 dandong=丹东 jinzhou=锦州 yingkou=营口 fuxin=阜新 liaoyang=辽阳 panjin=盘锦 tieling=铁岭 chaoyang=朝阳 huludao=葫芦岛');
  cn('JL','changchun=长春 jilin=吉林 siping=四平 liaoyuan=辽源 tonghua=通化 baishan=白山 songyuan=松原 baicheng=白城 yanbian=延边 yanji=延吉');
  cn('HL','harbin/haerbin=哈尔滨 qiqihar/qiqihaer=齐齐哈尔 jixi=鸡西 hegang=鹤岗 shuangyashan=双鸭山 daqing=大庆 yichun=伊春 jiamusi=佳木斯 qitaihe=七台河 mudanjiang=牡丹江 heihe=黑河 suihua=绥化 daxinganling=大兴安岭');
  cn('SH','shanghai=上海 pudong=浦东 minhang=闵行 songjiang=松江 jiading=嘉定 baoshan=宝山');
  cn('JS','nanjing/nanking=南京 wuxi=无锡 xuzhou=徐州 changzhou=常州 suzhou=苏州 nantong=南通 lianyungang=连云港 huaian=淮安 yancheng=盐城 yangzhou=扬州 zhenjiang=镇江 taizhou=泰州 suqian=宿迁 kunshan=昆山 jiangyin=江阴 changshu=常熟 zhangjiagang=张家港 taicang=太仓');
  cn('ZJ','hangzhou=杭州 ningbo=宁波 wenzhou=温州 jiaxing=嘉兴 huzhou=湖州 shaoxing=绍兴 jinhua=金华 quzhou=衢州 zhoushan=舟山 taizhou=台州 lishui=丽水 yiwu=义乌 yuyao=余姚 cixi=慈溪 xiaoshan=萧山 yuhang=余杭');
  cn('AH','hefei=合肥 wuhu=芜湖 bengbu=蚌埠 huainan=淮南 maanshan=马鞍山 huaibei=淮北 tongling=铜陵 anqing=安庆 huangshan=黄山 chuzhou=滁州 fuyang=阜阳 suzhou=宿州 luan=六安 bozhou=亳州 chizhou=池州 xuancheng=宣城');
  cn('FJ','fuzhou=福州 xiamen/amoy=厦门 putian=莆田 sanming=三明 quanzhou=泉州 zhangzhou=漳州 nanping=南平 longyan=龙岩 ningde=宁德 jinjiang=晋江');
  cn('JX','nanchang=南昌 jingdezhen=景德镇 pingxiang=萍乡 jiujiang=九江 xinyu=新余 yingtan=鹰潭 ganzhou=赣州 jian=吉安 yichun=宜春 fuzhou=抚州 shangrao=上饶');
  cn('SD','jinan/tsinan=济南 qingdao/tsingtao=青岛 zibo=淄博 zaozhuang=枣庄 dongying=东营 yantai=烟台 weifang=潍坊 jining=济宁 taian=泰安 weihai=威海 rizhao=日照 linyi=临沂 dezhou=德州 liaocheng=聊城 binzhou=滨州 heze=菏泽 '+
    'zhangqiu=章丘 laiwu=莱芜 licheng=历城 lixia=历下 huaiyin=槐荫 tianqiao=天桥 changqing=长清 shizhong=市中 gangcheng=钢城 jiyang=济阳 pingyin=平阴 shanghe=商河 mingshui=明水 '+
    'kuiwen=奎文 weicheng=潍城 hanting=寒亭 fangzi=坊子 qingzhou=青州 zhucheng=诸城 shouguang=寿光 anqiu=安丘 gaomi=高密 changyi=昌邑 linqu=临朐 changle=昌乐 '+
    'jiaozhou=胶州 pingdu=平度 laixi=莱西 jimo=即墨 chengyang=城阳 laoshan=崂山 huangdao=黄岛 zhangdian=张店 linzi=临淄 zhoucun=周村 huantai=桓台 yiyuan=沂源 tengzhou=滕州 guangrao=广饶 '+
    'longkou=龙口 laizhou=莱州 laiyang=莱阳 zhaoyuan=招远 penglai=蓬莱 qixia=栖霞 haiyang=海阳 rongcheng=荣成 rushan=乳山 wendeng=文登 qufu=曲阜 zoucheng=邹城 yanzhou=兖州 feicheng=肥城 xintai=新泰 '+
    'juxian=莒县 wulian=五莲 yishui=沂水 lanshan=兰山 junan=莒南 leling=乐陵 yucheng=禹城 qihe=齐河 linqing=临清 gaotang=高唐 zouping=邹平 boxing=博兴 caoxian=曹县');
  cn('HA','zhengzhou=郑州 kaifeng=开封 luoyang=洛阳 pingdingshan=平顶山 anyang=安阳 hebi=鹤壁 xinxiang=新乡 jiaozuo=焦作 puyang=濮阳 xuchang=许昌 luohe=漯河 sanmenxia=三门峡 nanyang=南阳 shangqiu=商丘 xinyang=信阳 zhoukou=周口 zhumadian=驻马店 jiyuan=济源');
  cn('HB','wuhan=武汉 huangshi=黄石 shiyan=十堰 yichang=宜昌 xiangyang/xiangfan=襄阳 ezhou=鄂州 jingmen=荆门 xiaogan=孝感 jingzhou=荆州 huanggang=黄冈 xianning=咸宁 suizhou=随州 enshi=恩施 xiantao=仙桃 qianjiang=潜江 tianmen=天门 shennongjia=神农架');
  cn('HN','changsha=长沙 zhuzhou=株洲 xiangtan=湘潭 hengyang=衡阳 shaoyang=邵阳 yueyang=岳阳 changde=常德 zhangjiajie=张家界 yiyang=益阳 chenzhou=郴州 yongzhou=永州 huaihua=怀化 loudi=娄底 xiangxi=湘西 jishou=吉首');
  cn('GD','guangzhou/canton=广州 shaoguan=韶关 shenzhen=深圳 zhuhai=珠海 shantou=汕头 foshan=佛山 jiangmen=江门 zhanjiang=湛江 maoming=茂名 zhaoqing=肇庆 huizhou=惠州 meizhou=梅州 shanwei=汕尾 heyuan=河源 yangjiang=阳江 qingyuan=清远 dongguan=东莞 zhongshan=中山 chaozhou=潮州 jieyang=揭阳 yunfu=云浮 nanshan=南山 baoan=宝安 shunde=顺德');
  cn('GX','nanning=南宁 liuzhou=柳州 guilin=桂林 wuzhou=梧州 beihai=北海 fangchenggang=防城港 qinzhou=钦州 guigang=贵港 yulin=玉林 baise=百色 hezhou=贺州 hechi=河池 laibin=来宾 chongzuo=崇左');
  cn('HI','haikou=海口 sanya=三亚 sansha=三沙 danzhou=儋州 qionghai=琼海 wenchang=文昌 wanning=万宁');
  cn('CQ','chongqing/chungking=重庆 yubei=渝北 shapingba=沙坪坝 wanzhou=万州 jiangbei=江北');
  cn('SC','chengdu=成都 zigong=自贡 panzhihua=攀枝花 luzhou=泸州 deyang=德阳 mianyang=绵阳 guangyuan=广元 suining=遂宁 neijiang=内江 leshan=乐山 nanchong=南充 meishan=眉山 yibin=宜宾 guangan=广安 dazhou=达州 yaan=雅安 bazhong=巴中 ziyang=资阳 aba/ngawa=阿坝 ganzi/garze=甘孜 liangshan=凉山 xichang=西昌');
  cn('GZ','guiyang=贵阳 liupanshui=六盘水 zunyi=遵义 anshun=安顺 bijie=毕节 tongren=铜仁 qianxinan=黔西南 qiandongnan=黔东南 qiannan=黔南 kaili=凯里 duyun=都匀 xingyi=兴义');
  cn('YN','kunming=昆明 qujing=曲靖 yuxi=玉溪 baoshan=保山 zhaotong=昭通 lijiang=丽江 puer=普洱 lincang=临沧 chuxiong=楚雄 honghe=红河 wenshan=文山 xishuangbanna=西双版纳 dali=大理 dehong=德宏 nujiang=怒江 diqing=迪庆 jinghong=景洪');
  cn('XZ','lhasa/lasa=拉萨 shigatse/rikaze/xigaze=日喀则 chamdo/changdu/qamdo=昌都 nyingchi/linzhi=林芝 shannan/lhoka=山南 nagqu/naqu=那曲 ali/ngari=阿里');
  cn('SN','xian=西安 tongchuan=铜川 baoji=宝鸡 xianyang=咸阳 weinan=渭南 yanan=延安 hanzhong=汉中 yulin=榆林 ankang=安康 shangluo=商洛');
  cn('GS','lanzhou=兰州 jiayuguan=嘉峪关 jinchang=金昌 baiyin=白银 tianshui=天水 wuwei=武威 zhangye=张掖 pingliang=平凉 jiuquan=酒泉 qingyang=庆阳 dingxi=定西 longnan=陇南 linxia=临夏 gannan=甘南');
  cn('QH','xining=西宁 haidong=海东 haibei=海北 huangnan=黄南 hainan=海南州 guoluo/golog=果洛 yushu=玉树 haixi=海西 geermu/golmud=格尔木');
  cn('NX','yinchuan=银川 shizuishan=石嘴山 wuzhong=吴忠 guyuan=固原 zhongwei=中卫');
  cn('XJ','urumqi/wulumuqi=乌鲁木齐 karamay/kelamayi=克拉玛依 turpan/tulufan=吐鲁番 hami/kumul=哈密 changji=昌吉 boertala/bortala=博尔塔拉 bayinguoleng/bayingolin=巴音郭楞 akesu/aksu=阿克苏 kizilsu/kezilesu=克孜勒苏 kashgar/kashi=喀什 hotan/hetian=和田 yili/ili=伊犁 tacheng=塔城 aletai/altay=阿勒泰 kuerle/korla=库尔勒 yining=伊宁 shihezi=石河子');
  add('HK','kowloonbay=九龙湾 hongkong/hongkongisland=香港 kowloon=九龙 central=中环 tsuenwan=荃湾 shatin=沙田');
  add('MO','macau/macao=澳门 taipa=氹仔');
  add('TW','taipei=台北 newtaipei=新北 taoyuan=桃园 taichung=台中 tainan=台南 kaohsiung=高雄 keelung=基隆 hsinchu=新竹 chiayi=嘉义 miaoli=苗栗 changhua=彰化 nantou=南投 yunlin=云林 pingtung=屏东 yilan=宜兰 hualien=花莲 taitung=台东 penghu=澎湖 kinmen=金门');
  add('US','monckscorner=蒙克斯科纳 councilbluffs=康瑟尔布拉夫斯 calumetcity=卡柳梅特城 manassas=马纳萨斯 newyork/newyorkcity/nyc=纽约 losangeles=洛杉矶 sanfrancisco=旧金山 sanjose=圣何塞 santaclara=圣克拉拉 sunnyvale=森尼韦尔 mountainview=山景城 fremont=弗里蒙特 sandiego=圣迭戈 seattle=西雅图 bellevue=贝尔维尤 redmond=雷德蒙德 portland=波特兰 chicago=芝加哥 houston=休斯敦 dallas=达拉斯 austin=奥斯汀 washington/washingtondc=华盛顿 ashburn=阿什本 reston=雷斯顿 boardman=博德曼 quincy=昆西 newark=纽瓦克 miami=迈阿密 boston=波士顿 atlanta=亚特兰大 denver=丹佛 phoenix=菲尼克斯 lasvegas=拉斯维加斯 philadelphia=费城 saltlakecity=盐湖城 honolulu=檀香山');
  add('CA','beauharnois=博阿努瓦 toronto=多伦多 montreal=蒙特利尔 vancouver=温哥华 ottawa=渥太华 calgary=卡尔加里 waterloo=滑铁卢');
  add('JP','tokyo=东京 osaka=大阪 kyoto=京都 yokohama=横滨 nagoya=名古屋 sapporo=札幌 fukuoka=福冈 kobe=神户 sendai=仙台 chiyoda=千代田 shinjuku=新宿 shibuya=涩谷 minato=港区 narita=成田');
  add('KR','seoul=首尔 busan=釜山 incheon=仁川 daegu=大邱 daejeon=大田 suwon=水原');
  add('SG','singapore=新加坡');
  add('MY','kualalumpur=吉隆坡 johorbahru=新山 penang=槟城');
  add('ID','jakarta=雅加达 surabaya=泗水');
  add('TH','bangkok=曼谷 chiangmai=清迈'); add('VN','hanoi=河内 hochiminh/hochiminhcity=胡志明市');
  add('PH','manila=马尼拉'); add('IN','mumbai=孟买 delhi=德里 newdelhi=新德里 bangalore/bengaluru=班加罗尔 chennai=金奈 hyderabad=海得拉巴');
  add('AU','sydney=悉尼 melbourne=墨尔本 perth=珀斯 brisbane=布里斯班 adelaide=阿德莱德 canberra=堪培拉');
  add('NZ','auckland=奥克兰 wellington=惠灵顿');
  add('GB','ipswich=伊普斯威奇 london=伦敦 manchester=曼彻斯特 cambridge=剑桥 oxford=牛津 edinburgh=爱丁堡 glasgow=格拉斯哥 birmingham=伯明翰');
  add('IE','dublin=都柏林'); add('FR','strasbourg=斯特拉斯堡 paris=巴黎 marseille=马赛 lyon=里昂');
  add('DE','falkenstein=法尔肯施泰因 berlin=柏林 munich/munchen=慕尼黑 hamburg=汉堡 frankfurt/frankfurtammain=法兰克福 dusseldorf=杜塞尔多夫 cologne/koln=科隆 nuremberg/nurnberg=纽伦堡');
  add('NL','amsterdam=阿姆斯特丹 rotterdam=鹿特丹 thehague=海牙'); add('BE','brussels=布鲁塞尔');
  add('CH','zurich=苏黎世 geneva=日内瓦 bern=伯尔尼'); add('AT','vienna/wien=维也纳');
  add('FI','helsinki=赫尔辛基'); add('SE','stockholm=斯德哥尔摩'); add('NO','oslo=奥斯陆'); add('DK','copenhagen=哥本哈根');
  add('PL','warsaw=华沙'); add('LT','vilnius=维尔纽斯'); add('CZ','prague=布拉格'); add('HU','budapest=布达佩斯');
  add('IT','rome/roma=罗马 milan/milano=米兰'); add('ES','madrid=马德里 barcelona=巴塞罗那'); add('PT','charneca=沙尔内卡 lisbon=里斯本');
  add('RU','moscow=莫斯科 saintpetersburg/stpetersburg=圣彼得堡 vladivostok=符拉迪沃斯托克 novosibirsk=新西伯利亚');
  add('UA','kyiv/kiev=基辅'); add('TR','istanbul=伊斯坦布尔 ankara=安卡拉'); add('AE','dubai=迪拜 abudhabi=阿布扎比');
  add('EG','cairo=开罗'); add('ZA','johannesburg=约翰内斯堡 capetown=开普敦');
  add('BR','saopaulo=圣保罗 riodejaneiro=里约热内卢'); add('MX','mexicocity=墨西哥城'); add('AR','buenosaires=布宜诺斯艾利斯');

  window.sjCityName = (country,region,city) => {
    const raw = String(city ?? '').trim();
    if (!raw) return '';
    const code = String(country || '').toUpperCase();
    const province = String(region || '').toUpperCase().replace(/^CN-/,'');
    let area = code;
    if (code === 'CN') area = ['HK','MO','TW'].includes(province) ? province : 'CN-'+province;
    const lookup = names.get(area) || (code === 'CN' ? unique : null);
    if (!lookup) return raw;
    const key = fold(raw);
    return lookup.get(key) || lookup.get(key.replace(/city$|市$|^([a-z]+?)shi$/,'$1')) || raw;
  };
})();
