/**
按照要求在 {@link Q2.onStartBtnClick} 中编写一段异步任务处理逻辑，具体执行步骤如下：
1. 调用 {@link Q2.loadConfig} 加载配置文件，获取资源列表
2. 根据资源列表调用 {@link Q2.loadFile} 加载资源文件
3. 资源列表中的所有文件加载完毕后，调用 {@link Q2.initSystem} 进行系统初始化
4. 系统初始化完成后，打印日志

- 附加要求
1. 加载文件时，需要做并发控制，最多并发 3 个文件
2. 加载文件时，需要添加超时控制，超时时间为 5 秒
3. 加载文件失败时，需要对单文件做 backoff retry 处理，重试次数为 3 次
4. 对错误进行捕获并打印输出
*/

const {ccclass, property} = cc._decorator;

@ccclass
export default class Q2 extends cc.Component {
    // 并发控制：最多同时加载的文件数
    private maxConcurrency = 3;
    // 超时时间：5秒
    private timeOut = 5000;
    // 最大重试次数：3次
    private maxRetryCount= 3;
    // backoff 基础延迟时间（毫秒）
    private  backoffDelayTime = 1000;

    public async onStartBtnClick() {
        // TODO: 请在此处开始作答

        try {
            cc.log('=== 开始执行异步任务 ===');
            cc.log('步骤1: 加载配置文件');
            const files = await this.loadConfig();
            cc.log("配置文件加载成功，共" + files.length + "个文件");

            cc.log('步骤2: 开始加载文件');
            await this.loadFilesWithControl(files);

            cc.log('步骤3: 初始化系统');
            await this.initSystem();
            cc.log('系统初始化完成');
            cc.log('=== 所有任务执行完毕 ===');
        } catch (error) {
            cc.error('执行过程中发生错误:', error);
        }
    }

    /**
     * 带并发控制的文件加载
     */
    private async loadFilesWithControl(files: string[]): Promise<void> {
        // 使用 Promise.all 和分批处理实现并发控制
        const results = [];
        for (let i = 0; i < files.length; i++) {
            results.push(false);
        }
        let completedCount = 0;
        // 将文件分成批次，每批最多 maxConcurrency 个
        for (let i = 0; i < files.length; i += this.maxConcurrency) {
            const batch = files.slice(i, i + this.maxConcurrency);
            // 并发加载当前批次
            const batchPromises = batch.map((file, index) => {
                const globalIndex = i + index;
                return this.loadFileWithRetry(file, globalIndex);
            });

            // 等待当前批次完成
            const batchResults = await Promise.all(batchPromises);
            // 更新结果
            batchResults.forEach((success, index) => {
                results[i + index] = success;
            });

            completedCount += batch.length;
            cc.log(`已完成 ${completedCount}/${files.length} 个文件`);
        }

        // 检查是否有文件加载失败
        const failedCount = results.filter(r => !r).length;
        if (failedCount > 0) {
            cc.warn(`警告: 有 ${failedCount} 个文件加载失败`);
        }
    }

    /**
     * 带超时控制和重试机制的文件加载
     */
    private async loadFileWithRetry(file: string, index: number): Promise<boolean> {
        let lastError: Error | null = null;

        // 最多重试 maxRetryCount 次
        for (let retry = 0; retry < this.maxRetryCount; retry++) {
            try {
                // 如果不是第一次尝试，应用 backoff 延迟
                if (retry > 0) {
                    const backoffDelay = this. backoffDelayTime * Math.pow(2, retry - 1);
                    // cc.log(`[${file}] 第 ${retry} 次重试，等待 ${backoffDelay}ms`);
                    await this.sleep(backoffDelay);
                }

                // 使用超时控制加载文件
                await this.loadFileWithTimeout(file);
                return true;

            } catch (error) {
                lastError = error as Error;
                cc.error(`[${file}] 第 ${retry + 1} 次尝试失败:`, lastError.message);
            }
        }

        // 所有重试都失败了
        cc.error(`[${file}] 达到最大重试次数 ${this.maxRetryCount}，最终失败`);
        return false;
    }

    /**
     * 带超时的文件加载
     */
    private loadFileWithTimeout(file: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const timeoutId = setTimeout(() => {
                const error = new Error(`[${file}] 加载超时（${this.timeOut / 1000}秒）`);
                cc.error(error.message);
                reject(error);
            }, this.timeOut);

            // 加载文件
            this.loadFile(file)
                .then(() => {
                    clearTimeout(timeoutId);
                    resolve();
                })
                .catch((error) => {
                    clearTimeout(timeoutId);
                    reject(error);
                });
        });
    }

    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => {
            // 设置定时器，ms 毫秒后执行
            setTimeout(() => {
                resolve();
            }, ms);
        });
    }

    // #region 以下是辅助测试题而写的一些 mock 函数，请勿修改

    /**
     * 加载配置文件
     * @returns 文件列表
     */
    public async loadConfig(): Promise<string[]> {
        return new Promise((resolve, reject) => {
            cc.log('load config start');
            setTimeout(() => {
                if (Math.random() > 0.01) {
                    cc.log('load config success');
                    const files: string[] = [];
                    for (let i = 0; i < 10; i++) {
                        files.push(`file-${i}`);
                    }
                    resolve(files);
                } else {
                    cc.log('load config failed');
                    reject();
                }
            }, 1000);
        });
    }

    /**
     * 加载文件
     * @param file 
     * @returns 
     */
    public async loadFile(file: string): Promise<void> {
        return new Promise((resolve, reject) => {
            cc.log(`load file start: ${file}`);
            setTimeout(() => {
                if (Math.random() > 0.01) {
                    cc.log(`load file success: ${file}`);
                    resolve();
                } else {
                    cc.log(`load file failed: ${file}`);
                    reject();
                }
            }, Math.floor(Math.random() * 2000) + 1000);
        });
    }

    /**
     * 初始化系统
     * @returns 
     */
    public async initSystem(): Promise<void> {
        return new Promise((resolve, reject) => {
            cc.log('init system start');
            setTimeout(() => {
                cc.log('init system success');
                resolve();
            }, 1000);
        });
    }

    // #endregion
}
