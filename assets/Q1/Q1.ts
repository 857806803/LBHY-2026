/**
界面上有三个输入框，分别对应 X,Y,Z 的值，请实现 {@link Q1.onGenerateBtnClick} 函数，生成一个 10 × 10 的可控随机矩阵，并显示到界面上，矩阵要求如下：
1. {@link COLORS} 中预定义了 5 种颜色
2. 每个点可选 5 种颜色中的 1 种
3. 按照从左到右，从上到下的顺序，依次为每个点生成颜色，(0, 0)为左上⻆点，(9, 9)为右下⻆点，(0, 9)为右上⻆点
4. 点(0, 0)随机在 5 种颜色中选取
5. 其他各点的颜色计算规则如下，设目标点坐标为(m, n）：
    a. (m, n - 1)所属颜色的概率为基准概率加 X%
    b. (m - 1, n)所属颜色的概率为基准概率加 Y%
    c. 如果(m, n - 1)和(m - 1, n)同色，则该颜色的概率为基准概率加 Z%
    d. 其他颜色平分剩下的概率
*/

const {ccclass, property} = cc._decorator;

const COLORS = [
    cc.Color.RED,
    cc.Color.GREEN,
    cc.Color.BLUE,
    cc.Color.YELLOW,
    cc.Color.ORANGE,
];

// 每个格子的大小
const GRID_ITEM_SIZE = 60;

@ccclass
export default class Q1 extends cc.Component {

    @property(cc.EditBox)
    private xEditBox: cc.EditBox = null;

    @property(cc.EditBox)
    private yEditBox: cc.EditBox = null;

    @property(cc.EditBox)
    private zEditBox: cc.EditBox = null;

    @property(cc.Node)
    private gridRootNode: cc.Node = null;

    @property(cc.Prefab)
    private gridItemPrefab: cc.Prefab = null;


    /**
        假设 X=10, Y=15, Z=20：
        情况1: 左边和上边都是红色
        → 红色概率 = 20% + 20% = 40%
        → 其他4种颜色各占 15% ((100-40)/4)

        情况2: 左边是红色，上边是蓝色
        → 红色概率 = 20% + 10% = 30%
        → 蓝色概率 = 20% + 15% = 35%
        → 其他3种颜色各占约 11.67% ((100-65)/3)

        (0, 0) 位置：
        红色：20%
        绿色：20%
        蓝色：20%
        黄色：20%
        橙色：20%

        (1, 1) 位置（假设左边是红色，上边是蓝色）：
        红色：30% (20% + 10%)
        蓝色：35% (20% + 15%)
        绿色：11.67%
        黄色：11.67%
        橙色：11.67%
     */
    public onGenerateBtnClick() {
        // TODO: 请在此处开始作答
        this.gridRootNode.removeAllChildren();
        
        // 获取X、Y、Z的值
        const X = parseInt(this.xEditBox.string) || 0;
        const Y = parseInt(this.yEditBox.string) || 0;
        const Z = parseInt(this.zEditBox.string) || 0;
        
        // 创建10x10的矩阵
        for (let m = 0; m < 10; m++) {
            for (let n = 0; n < 10; n++) {
                let color: cc.Color;
                
                if (m === 0 && n === 0) {
                    // (0, 0)随机选取颜色
                    const randomIndex = Math.floor(Math.random() * COLORS.length);
                    color = COLORS[randomIndex];
                } else {
                    // 获取左边和上边的颜色
                    const leftColor = n > 0 ? this.getGridItemColor(m, n - 1) : null;
                    const topColor = m > 0 ? this.getGridItemColor(m - 1, n) : null;
                    
                    // 计算各颜色的概率
                    const probabilities: number[] = new Array(COLORS.length).fill(0);
                    const baseProb = 0.2; // 基准概率20%
                    
                    let usedColors: number[] = [];
                    
                    if (leftColor && topColor && leftColor.equals(topColor)) {
                        // 如果左边和上边颜色相同，该颜色概率为基准概率加Z%
                        const colorIndex = COLORS.findIndex(c => c.equals(leftColor));
                        if (colorIndex !== -1) {
                            probabilities[colorIndex] = baseProb + Z / 100;
                            usedColors.push(colorIndex);
                        }
                    } else {
                        // 左边颜色概率为基准概率加X%
                        if (leftColor) {
                            const colorIndex = COLORS.findIndex(c => c.equals(leftColor));
                            if (colorIndex !== -1) {
                                probabilities[colorIndex] = baseProb + X / 100;
                                usedColors.push(colorIndex);
                            }
                        }
                        
                        // 上边颜色概率为基准概率加Y%
                        if (topColor) {
                            const colorIndex = COLORS.findIndex(c => c.equals(topColor));
                            if (colorIndex !== -1 && !usedColors.includes(colorIndex)) {
                                probabilities[colorIndex] = baseProb + Y / 100;
                                usedColors.push(colorIndex);
                            }
                        }
                    }
                    
                    // 计算已使用的概率总和
                    const usedProbSum = probabilities.reduce((sum, p) => sum + p, 0);
                    // 剩余概率平分给其他颜色
                    const remainingProb = Math.max(0, 1 - usedProbSum);
                    const otherColorCount = COLORS.length - usedColors.length;
                    
                    if (otherColorCount > 0) {
                        const otherProb = remainingProb / otherColorCount;
                        for (let i = 0; i < COLORS.length; i++) {
                            if (!usedColors.includes(i)) {
                                probabilities[i] = otherProb;
                            }
                        }
                    }
                    
                    // 根据概率随机选择颜色
                    const random = Math.random();
                    let cumulative = 0;
                    for (let i = 0; i < COLORS.length; i++) {
                        cumulative += probabilities[i];
                        if (random <= cumulative) {
                            color = COLORS[i];
                            break;
                        }
                    }
                }
                
                // 创建格子节点
                const gridItem = cc.instantiate(this.gridItemPrefab);
                gridItem.color = color;
                // 设置位置，(0, 0)在左上角
                gridItem.setPosition(n * GRID_ITEM_SIZE - 270, -m * GRID_ITEM_SIZE + 270);
                // 存储坐标信息便于后续获取
                gridItem['gridX'] = n;
                gridItem['gridY'] = m;
                this.gridRootNode.addChild(gridItem);
            }
        }
    }
    
    /**
     * 获取指定坐标格子的颜色
     */
    private getGridItemColor(row: number, col: number): cc.Color | null {
        const children = this.gridRootNode.children;
        for (const child of children) {
            if (child['gridX'] === col && child['gridY'] === row) {
                return child.color;
            }
        }
        return null;
    }
}
