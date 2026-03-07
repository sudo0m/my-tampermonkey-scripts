// ==UserScript==
// @name         币安刷alpha
// @namespace    http://tampermonkey.net/
// @version      0.3
// @author       sudo0m
// @description  获取数据, 添加按钮, 填充价格并修改总额
// @match        https://www.binance.com/zh-CN/alpha/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // --- 你的选择器 ---
	// 成交额
	const limitTotal2 = 128

    // 1. 数据源 获取的最新数据 ，这里选择成交记录 价格usdt的dom元素 获取要使用 获取js路径
    const DATA_SELECTOR = "#__APP > div.bg-TradeBg.flex.flex-col > div.bg-TradeBg.md\\:pt-\\[4px\\].h-\\[1097px\\].relative.flex-layout-container > div > div:nth-child(6) > div > div > div > div.text-PrimaryText.w-full.h-full > div > div > div:nth-child(2) > div > div > div:nth-child(1) > div.flex-1.cursor-pointer.min-w-\\[72px\\]";

    // 2. 价格输入框
    const PRICE_INPUT_SELECTOR = "#limitPrice";

    // 3. 总额输入框
    const TOTAL_INPUT_SELECTOR = "#limitTotal";

    // 4. 在买入的按钮元素，会在这个元素之前添加一个自己设置的dom 获取要使用 获取js路径
    const REFERENCE_BUTTON_SELECTOR = "#__APP > div.bg-TradeBg.flex.flex-col > div.bg-TradeBg.md\\:pt-\\[4px\\].h-\\[1097px\\].relative.flex-layout-container > div > div:nth-child(8) > div > div > div > div > div.bn-flex.h-auto.md\\:h-\\[310px\\].flex-col.justify-start.gap-y-\\[8px\\].mt-\\[8px\\] > div.flex.flex-col.gap-\\[10px\\] > button.bn-button.bn-button__buy.data-size-middle.w-full";

    // --- 核心功能 ---

    /**
     * @description 专用于修改 React 控制的 <input> 元素的值
     * @param {HTMLInputElement} element - 你要修改的 input 元素
     * @param {string} newValue - 你想设置的新值
     */
    function setReactInputValue(element, newValue) {
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
            window.HTMLInputElement.prototype,
            "value"
        ).set;
        nativeInputValueSetter.call(element, newValue);

        const event = new Event('input', { bubbles: true, cancelable: true });
        element.dispatchEvent(event);
    }

    /**
     * @description 获取并返回指定元素内的文本数据
     * @returns {string | null} 找到的文本数据，或 null
     */
    function getLatestData() {
        const dataElement = document.querySelector(DATA_SELECTOR);

        if (dataElement) {
            const dataText = dataElement.innerText || dataElement.textContent;
            const numericValue = parseFloat(dataText.replace(/,/g, '').trim());

            if (!isNaN(numericValue)) {
                console.log("数据获取成功 (处理后):", numericValue);
                return String(numericValue); // 以字符串形式返回
            } else {
                console.warn("未能在数据中解析出数字:", dataText);
                return dataText.trim();
            }
        } else {
            console.error("油猴脚本错误：未找到【数据】元素");
            return null;
        }
    }

    /**
     * @description 在指定位置添加一个自定义按钮
     */
    function addCustomButton() {
        const referenceButton = document.querySelector(REFERENCE_BUTTON_SELECTOR);

        if (referenceButton) {
            const myButton = document.createElement('button');
            myButton.textContent = '一键获取填入'; // 你的按钮文字

            // 你的样式
            myButton.style.marginTop = '10px';
            myButton.style.padding = '8px';
            myButton.style.backgroundColor = '#007bff';
            myButton.style.color = 'white';
            myButton.style.border = 'none';
            myButton.style.borderRadius = '4px';
            myButton.style.cursor = 'pointer';
            myButton.style.width = '100%';
            myButton.style.marginBottom = '10px';

            // 4. 【已更新】为按钮添加点击事件
            myButton.addEventListener('click', () => {
                console.log("自定义按钮被点击！");

                // === 任务1: 填充价格 ===
                const latestData = getLatestData();
                const priceInput = document.querySelector(PRICE_INPUT_SELECTOR);

                if (latestData !== null && priceInput) {
                    console.log(`正在将价格设置为: ${latestData}`);
                    setReactInputValue(priceInput, latestData);
                } else {
                    console.error("填充价格失败。未找到数据或价格框。");
                }

                // === 任务2: 修改总额 ===
                const totalInput = document.querySelectorAll(TOTAL_INPUT_SELECTOR)[1];
                const totalInput2 = document.querySelectorAll(TOTAL_INPUT_SELECTOR)[0];

                if (totalInput) {
                    const currentTotalText = latestData;
                    const currentTotal = parseFloat(currentTotalText);

                    if (!isNaN(currentTotal)) {
                        // 执行减法
                        const newTotal = currentTotal - 0.00000001;

                        console.log(`正在将总额从 ${currentTotalText} 修改为 ${newTotal}`);
                        setReactInputValue(totalInput, newTotal);
						// 购买数量
                        setReactInputValue(totalInput2, limitTotal2);
                    } else {
                        console.error("总额框的值不是一个有效数字:", currentTotalText);
                    }
                } else {
                    console.error("未能找到总额框 #limitTotal");
                }
            });

            // 5. 把新按钮插入到“参考按钮”的【前面】
            referenceButton.before(myButton);
            console.log("油猴脚本：自定义按钮添加成功。");

        } else {
            console.error("油猴脚本错误：未找到【参考按钮】元素");
        }
    }

    // --- 执行 ---

    // 增加到 3 秒，确保 React 页面加载完成
    setTimeout(() => {
        addCustomButton();
    }, 3000);

})();
