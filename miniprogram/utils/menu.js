/** 菜单分类与菜品（演示数据，可对接后端） */
const MENU = [
  {
    id: 'hot',
    name: '热销',
    items: [
      {
        id: 'd001',
        name: '招牌卤肉饭',
        desc: '慢炖卤肉·溏心蛋·小菜',
        price: 28,
        tag: '热销',
        sales: 1288,
        detail: '选用五花肉慢炖入味，配卤蛋与爽口小菜。可备注少饭/多饭。',
        spicy: 0
      },
      {
        id: 'd002',
        name: '藤椒鸡饭',
        desc: '微麻鲜香·配例汤',
        price: 26,
        tag: '推荐',
        sales: 956,
        detail: '藤椒油淋鸡腿肉，微麻不呛，配番茄蛋花例汤。',
        spicy: 1
      },
      {
        id: 'd003',
        name: '番茄牛腩面',
        desc: '手工面·大块牛腩',
        price: 32,
        tag: '',
        sales: 742,
        detail: '牛骨与番茄熬制汤底，手工拉面，牛腩软烂。',
        spicy: 0
      }
    ]
  },
  {
    id: 'rice',
    name: '米饭套餐',
    items: [
      {
        id: 'd010',
        name: '宫保鸡丁饭',
        desc: '花生酥脆·微辣',
        price: 24,
        tag: '',
        sales: 621,
        detail: '经典糊辣荔枝味，鸡丁嫩滑，花生酥脆。',
        spicy: 2
      },
      {
        id: 'd011',
        name: '黑椒牛柳饭',
        desc: '铁板风味',
        price: 30,
        tag: '',
        sales: 533,
        detail: '牛柳黑椒汁现炒，配时令蔬菜。',
        spicy: 0
      },
      {
        id: 'd012',
        name: '咖喱鸡饭',
        desc: '日式咖喱·土豆胡萝卜',
        price: 25,
        tag: '',
        sales: 489,
        detail: '日式咖喱块熬制，土豆胡萝卜软糯。',
        spicy: 0
      }
    ]
  },
  {
    id: 'noodle',
    name: '面食',
    items: [
      {
        id: 'd020',
        name: '葱油拌面',
        desc: '本帮风味',
        price: 16,
        tag: '',
        sales: 1102,
        detail: '小葱熬葱油，酱油调味，简单鲜香。',
        spicy: 0
      },
      {
        id: 'd021',
        name: '酸辣粉',
        desc: '红薯粉·花生碎',
        price: 18,
        tag: '',
        sales: 887,
        detail: '红薯粉爽滑，酸辣开胃，花生碎增香。',
        spicy: 2
      },
      {
        id: 'd022',
        name: '清汤牛肉面',
        desc: '牛骨汤底',
        price: 28,
        tag: '',
        sales: 654,
        detail: '清汤牛骨底，白切牛肉片，香菜可按备注调整。',
        spicy: 0
      }
    ]
  },
  {
    id: 'drink',
    name: '饮品小食',
    items: [
      {
        id: 'd030',
        name: '酸梅汤',
        desc: '冰镇',
        price: 8,
        tag: '',
        sales: 2103,
        detail: '乌梅山楂熬制，冰镇更解腻。',
        spicy: 0
      },
      {
        id: 'd031',
        name: '柠檬蜂蜜茶',
        desc: '少糖可选',
        price: 12,
        tag: '',
        sales: 876,
        detail: '鲜柠檬与蜂蜜，可在备注写少糖/去冰。',
        spicy: 0
      },
      {
        id: 'd032',
        name: '红糖糍粑',
        desc: '4 块',
        price: 14,
        tag: '',
        sales: 445,
        detail: '外酥里糯，配黄豆粉与红糖浆。',
        spicy: 0
      }
    ]
  }
]

function findDish(dishId) {
  for (const cat of MENU) {
    const d = cat.items.find((x) => x.id === dishId)
    if (d) return { ...d, categoryId: cat.id, categoryName: cat.name }
  }
  return null
}

function filterMenuByKeyword(menu, kw) {
  const k = (kw || '').trim()
  if (!k) return menu
  return menu
    .map((cat) => ({
      ...cat,
      items: cat.items.filter((d) => d.name.includes(k) || d.desc.includes(k) || (d.tag && d.tag.includes(k)))
    }))
    .filter((cat) => cat.items.length > 0)
}

const SPICY_LABEL = { 0: '不辣', 1: '微辣', 2: '中辣' }

module.exports = { MENU, findDish, filterMenuByKeyword, SPICY_LABEL }
