// ==UserScript==
// @name         Lenso.ai 去 模糊
// @namespace    http://tampermonkey.net/
// @version      0.1
// @description  try to take over the world!
// @author       sudo0m
// @match        https://lenso.ai/*
// @icon         https://lenso.ai/favicon-32x32.png
// @grant        none
// ==/UserScript==

(function() {
    'use strict';
    console.log("去模糊加载成功");
    let myParse = JSON.parse;

    // 重写 JSON.parse 方法
    JSON.parse = (item) => {
        // 只替换 "LOCKED" 为 "FREE" 需要在 item 中找到
        let modifiedItem = item.replaceAll("LOCKED", "FREE");

        console.log(modifiedItem);

        // 返回解析后的结果
        return myParse(modifiedItem);
    }
})();