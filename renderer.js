// 初始化所见即所得编辑器
document.addEventListener("DOMContentLoaded", function () {
    const editor = document.getElementById("editor");

    // 监听用户输入
    editor.addEventListener("input", function () {
        formatMarkdown(editor);
    });

    // 监听快捷键
    editor.addEventListener("keydown", function (event) {
        if (event.metaKey || event.ctrlKey) {
            switch (event.key) {
                case "b":
                    document.execCommand("bold");
                    event.preventDefault();
                    break;
                case "i":
                    document.execCommand("italic");
                    event.preventDefault();
                    break;
                case "k":
                    const url = prompt("输入链接地址:");
                    if (url) document.execCommand("createLink", false, url);
                    event.preventDefault();
                    break;
            }
        }
    });
});

// Markdown 格式化函数
function formatMarkdown(editor) {
    let content = editor.innerHTML;

    // **加粗** → <strong>加粗</strong>
    content = content.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

    // *斜体* → <em>斜体</em>
    content = content.replace(/\*(.*?)\*/g, "<em>$1</em>");

    // # 标题1 → <h1>标题1</h1>
    content = content.replace(/^# (.*$)/gm, "<h1>$1</h1>");
    content = content.replace(/^## (.*$)/gm, "<h2>$1</h2>");
    content = content.replace(/^### (.*$)/gm, "<h3>$1</h3>");

    // `代码` → <code>代码</code>
    content = content.replace(/`([^`]+)`/g, "<code>$1</code>");

    // > 引用 → <blockquote>引用</blockquote>
    content = content.replace(/^> (.*$)/gm, "<blockquote>$1</blockquote>");

    editor.innerHTML = content;
}