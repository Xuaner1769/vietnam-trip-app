// Starter data — only inserted the first time the database is empty.
// 初始数据：数据库为空时才写入，之后大家在 App 里改。
const Y = '2026-12';
const it = (day, time, city, title, note = '') =>
  ({ kind: 'itinerary', data: { date: `${Y}-${day}`, time, city, title, note } });
const place = (city, category, name, note, query) =>
  ({ kind: 'place', data: { city, category, name, note, query: query || `${name} ${city}`, visited: false, suggested: true } });
const check = (text, owner = 'everyone') =>
  ({ kind: 'checklist', data: { text, owner, link: '', doneBy: [] } });

module.exports = {
  // People are NOT preset: whoever registers becomes a member (first one = admin).
  // 不预设成员：谁注册谁就是成员，第一个注册的是管理员。
  settings: {
    tripName: 'Vietnam 2026 🇻🇳',
    rate: 6430,     // VND per 1 MYR — editable in Settings
    maxMembers: 5,  // registration closes when this many people have joined
  },
  items: [
    it('16', '', 'JB → KL', 'JB → KL by Yoyobus 大巴', 'Overnight in KL'),
    it('17', '', 'KL → Hanoi', '✈️ Fly KL → Hanoi 飞河内', 'Add flight no. & time'),
    it('17', '', 'Hanoi', 'Check in hotel 入住', ''),
    it('18', '', 'Hanoi', 'Explore Hanoi 河内一日', 'Old Quarter, Hoan Kiem Lake'),
    it('19', '', 'Hanoi → Phu Quoc', '✈️ Fly Hanoi → Phu Quoc 飞富国岛', 'Add flight no. & time'),
    it('20', '', 'Phu Quoc', 'Phu Quoc day 富国岛', ''),
    it('21', '', 'Phu Quoc', 'Phu Quoc day 富国岛', ''),
    it('22', '', 'Phu Quoc → Hanoi', '✈️ Fly Phu Quoc → Hanoi 回河内', 'Add flight no. & time'),
    it('23', '', 'Hanoi', 'Hanoi day 河内', ''),
    it('24', '', 'Hanoi → KL', '✈️ Fly home Hanoi → KL 回家', 'Add flight no. & time'),

    place('Hanoi', 'sight', 'Hoan Kiem Lake', '还剑湖, 晚上和周末很热闹', 'Hoan Kiem Lake Hanoi'),
    place('Hanoi', 'sight', 'Hanoi Old Quarter', '老城区 36 古街', 'Hanoi Old Quarter'),
    place('Hanoi', 'sight', 'Hanoi Train Street', '火车街', 'Hanoi Train Street'),
    place('Hanoi', 'sight', 'Temple of Literature', '文庙', 'Temple of Literature Hanoi'),
    place('Hanoi', 'food', 'Bun Cha Huong Lien', '烤肉米线 (Obama 去过的店)', 'Bun Cha Huong Lien Hanoi'),
    place('Hanoi', 'food', 'Cafe Giang', '鸡蛋咖啡 Egg coffee', 'Cafe Giang Hanoi'),
    place('Hanoi', 'food', 'Pho Bat Dan', '河粉 Pho', 'Pho Bat Dan Hanoi'),
    place('Hanoi', 'sight', 'Ta Hien Beer Street', '啤酒街, 晚上去', 'Ta Hien Street Hanoi'),
    place('Hanoi', 'trip', 'Ha Long Bay day trip', '下龙湾一日游', 'Ha Long Bay'),
    place('Hanoi', 'trip', 'Ninh Binh / Trang An day trip', '宁平 长安一日游', 'Trang An Ninh Binh'),
    place('Phu Quoc', 'sight', 'Sao Beach', '星星沙滩 Bai Sao', 'Sao Beach Phu Quoc'),
    place('Phu Quoc', 'sight', 'Hon Thom Cable Car', '跨海缆车', 'Hon Thom Cable Car Phu Quoc'),
    place('Phu Quoc', 'sight', 'Sunset Town', '日落小镇 + Kiss Bridge', 'Sunset Town Phu Quoc'),
    place('Phu Quoc', 'food', 'Phu Quoc Night Market', '夜市海鲜', 'Phu Quoc Night Market'),
    place('Phu Quoc', 'sight', 'Grand World Phu Quoc', '不夜城', 'Grand World Phu Quoc'),
    place('Phu Quoc', 'sight', 'VinWonders Phu Quoc', '主题乐园', 'VinWonders Phu Quoc'),

    check('Passport (6+ months valid) 护照'),
    check('Travel insurance — Lonpac Travel Secure 旅游保险'),
    check('Flight e-tickets 电子机票'),
    check('Hotel bookings 酒店订单'),
    check('Yoyobus ticket JB → KL 大巴票'),
    check('eSIM / SIM card 上网卡'),
    check('Grab app installed 装好 Grab'),
    check('Some cash in VND 换越南盾'),
    check('Power adapter 转换插头'),
    check('Light jacket for Hanoi 河内外套'),
    check('Swimwear + sunscreen for Phu Quoc 泳衣防晒'),
  ],
};
