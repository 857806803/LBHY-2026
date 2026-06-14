/*
请仔细观察根目录中提供的知名消除游戏 Candy Crush 录屏中，选关界面对话框 Play 按钮的动画效果，请复刻这一效果，使用代码实现或者 Animation 均可，动画包括：
- 按钮出现
- 按钮按下
- 按钮弹起
*/

const {ccclass, property} = cc._decorator;

@ccclass
export default class Q3 extends cc.Component {
    @property(cc.Node)
    private playNode: cc.Node = null;

    @property(cc.Node)
    private playBtn: cc.Node = null; 

    private originalColor: cc.Color = null;
    private isPressed: boolean = false;
    private off_sc: number = 1;  //按钮缩放数值

    onLoad() {
        // 保存按钮原始颜色
        if (this.playBtn) {
            this.originalColor = this.playBtn.color.clone();
            this.playBtn.on(cc.Node.EventType.TOUCH_START, this.onBtnStart, this);
            this.playBtn.on(cc.Node.EventType.TOUCH_END, this.onBtnEnd, this);
            this.playBtn.on(cc.Node.EventType.TOUCH_CANCEL, this.onBtnCancel, this);
        }
    }

    private onShowBtnClick() {
        // TODO: 请在此处开始作答
        cc.log("onShowBtnClick")
        let node = this.playBtn
        node.scale = 0
        // 先执行出现动画
        let firstTime = 0.15
        cc.tween(node)
            .to(0.08, { angle: -3, scaleX: 0.74, scaleY: 0.67 }, { easing: 'quadOut' })
            .to(0.08, { angle: 3, scaleX: 1.27, scaleY: 0.7 }, { easing: 'quadOut' })
            .to(0.08, { angle: -2, scaleX: 0.93, scaleY: 1.13 }, { easing: 'quadOut' })
            .to(0.08, { angle: 2, scaleX: 1.02, scaleY:1.02 }, { easing: 'quadOut' })
            .to(0.08, { angle: -1, scaleX:1, scaleY: 1 }, { easing: 'quadOut' })
            .to(0.08, { angle: 1, scaleX: 1, scaleY:1 }, { easing: 'quadOut' })
            .to(firstTime, { angle: 0, scaleX: 1, scaleY: 1 }, { easing: 'elasticOut' })
            //出现动画完成后，开始呼吸效果
            .call(() => {
                this.startBreathAnimation();
            })
            .start();
    }

    private onBtnStart() {
        cc.log("按下按钮")
        // 设置按下状态
        this.isPressed = true;
        // 先停止之前的动作
        cc.Tween.stopAllByTarget(this.playBtn);
        // 设置缩放系数为0.8
        this.off_sc = 0.8;
        // 按钮按下时的效果：先快速缩放到0.8，然后启动缩小后的呼吸动画
        cc.tween(this.playBtn)
            .to(0.1, { scaleX: this.off_sc, scaleY: this.off_sc }, { easing: 'quadOut' })
            .call(() => {
                // 只有在按钮仍处于按下状态时才启动呼吸动画
                if (this.isPressed) {
                    this.startBreathAnimation();
                }
            })
            .start();
        this.playBtn.color = cc.Color.GRAY;
    }

    private startBreathAnimation() {
        // 停止之前的呼吸动画
        cc.Tween.stopAllByTarget(this.playBtn);
        // 根据当前的 off_sc 启动呼吸动画
        let baseScale = this.off_sc;
        cc.tween(this.playBtn)
            .repeatForever(
                cc.tween()
                    .to(0.5, { scaleX: 1.03 * baseScale, scaleY: 0.94 * baseScale }, { easing: 'quadOut' })
                    .to(0.4, { scaleX: 0.98 * baseScale, scaleY: 1.03 * baseScale }, { easing: 'quadOut' })
                    .call(() => {
                        cc.log("呼吸动画完成")
                    })
                )
            .start();
    }

    private onBtnCancel() {
        cc.log("取消按钮")
        this.resetAnimation();
    }

    private onBtnEnd() {
        cc.log("弹起按钮")
        this.resetAnimation();
    }

    //松开或者取消按钮时的动画
    private resetAnimation() {
        // 重置缩放状态
        this.off_sc = 1;
        this.isPressed = false;
        // 先停止之前的动作
        cc.Tween.stopAllByTarget(this.playBtn);
        // 按钮释放效果：弹性恢复到正常大小，然后启动正常呼吸动画
        cc.tween(this.playBtn)
            .to(0.05, { scaleX: 1, scaleY: 1 }, { easing: 'quadOut' })
            .to(0.05, { scaleX: 1.25, scaleY: 1.25 }, { easing: 'quadOut' })
            .to(0.05, { scaleX: 0.95, scaleY: 0.95 }, { easing: 'quadOut' })
            .to(0.05, { scaleX: 1.05, scaleY: 1.05 }, { easing: 'quadOut' })
            .to(0.05, { scaleX: 0.98, scaleY: 0.98 }, { easing: 'quadOut' })
            .to(0.12, { scaleX: 1, scaleY: 1 }, { easing: 'elasticOut' })
            .call(() => {
                this.startBreathAnimation();
            })
            .start();
        this.playBtn.color = this.originalColor;
    }
}
