# 访问地图底图

[世界](./visits-world.json)和[中国](./visits-china.json)两套底图使用 [Natural Earth](https://www.naturalearthdata.com/) 的 1:50m 公有领域地理数据，按[使用条款](https://www.naturalearthdata.com/about/terms-of-use/)处理。页面只加载本站的简化矢量路径。

- 世界图采用 Equal Earth 投影。来源为 [Admin 0 Countries](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_admin_0_countries.geojson) 与 [Admin 0 Map Units](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_admin_0_map_units.geojson)。使用两位地区代码匹配访问数据。省略南极洲，过小的区域以定位点示意。
- 中国图采用阿尔伯斯等积投影，中央经线为东经 105°，标准纬线为北纬 25° 和 47°。来源为 [Admin 1 States and Provinces](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_admin_1_states_provinces.geojson) 和 Admin 0 Countries。包含 34 个省级统计区域。
- 区域的 `x`、`y` 为图内标签锚点，仅表示所在区域。底图按屏幕显示比例简化，局部边界、小岛和海域未完整绘出。统计示意图仅用于展示访问分布。

## 城市标记

[城市坐标](./visit-points.json)取自公开数据中的城市代表点，按对应底图投影并取整至 0.1 个绘图单位。标记只代表城市的大致位置，与访客设备所在位置无关。缺少可靠对应关系的城市不标点。

- 主要点位来自 [Natural Earth 1:10m Populated Places](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_populated_places_simple.geojson)，公有领域数据。
- 东营、滨州、章丘的代表点来自 Vonng 的 [ADCODE](https://github.com/Vonng/adcode/tree/master/data/adcode)，原始资料来源见项目说明。按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用，已筛选、转换为图上坐标并缩短名称。
- 九龙湾、蒙克斯科纳、康瑟尔布拉夫斯、卡柳梅特城、马纳萨斯、博阿努瓦、伊普斯威奇、斯特拉斯堡、沙尔内卡和法尔肯施泰因的补充地名资料来自 [GeoNames](https://www.geonames.org/)（[CC BY 署名说明](https://www.geonames.org/export/)）。地名转为中文，代表点按本站底图投影并四舍五入。斯特拉斯堡的地理位置另参考[联合国地名专家组](https://ungegn.un.org/dashboard/cities/details?crM49=250&id=1118)。部分重名城镇仅在省区代码匹配时标点。
- 美国的 10 个补充点位来自 Kelvin S. do Prado 的 [U.S. Cities Database](https://github.com/kelvins/US-Cities-Database)，下附适用于该部分的许可声明。

```text
MIT License

Copyright (c) 2017 Kelvin S. do Prado

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
