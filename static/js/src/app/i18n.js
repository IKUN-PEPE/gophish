/**
 * Gophish i18n module - Supports English and Simplified Chinese
 */
(function (window, $) {
    'use strict';

    var STORAGE_KEY = 'gophish_language';
    var DEFAULT_LANG = 'zh_CN'; // Default to Chinese as requested for localization

    var translations = {
        en_US: {
            "Dashboard": "Dashboard",
            "Campaigns": "Campaigns",
            "Users & Groups": "Users & Groups",
            "Email Templates": "Email Templates",
            "Landing Pages": "Landing Pages",
            "Sending Profiles": "Sending Profiles",
            "Account Settings": "Account Settings",
            "User Management": "User Management",
            "Webhooks": "Webhooks",
            "User Guide": "User Guide",
            "API Documentation": "API Documentation",
            "Login": "Login",
            "Logout": "Logout",
            "Sign in": "Sign in",
            "Please sign in": "Please sign in",
            "Username": "Username",
            "Password": "Password",
            "Old Password": "Old Password",
            "New Password": "New Password",
            "Confirm New Password": "Confirm New Password",
            "Confirm Password": "Confirm Password",
            "Reset Your Password": "Reset Your Password",
            "Save Password": "Save Password",
            "Reset": "Reset",
            "Save": "Save",
            "Save changes": "Save changes",
            "Cancel": "Cancel",
            "Close": "Close",
            "Delete": "Delete",
            "Edit": "Edit",
            "Back": "Back",
            "Refresh": "Refresh",
            "Refreshing": "Refreshing",
            "Complete": "Complete",
            "Completed!": "Completed!",
            "Actions": "Actions",
            "Name": "Name",
            "Status": "Status",
            "Created Date": "Created Date",
            "Last Modified Date": "Last Modified Date",
            "Modified Date": "Modified Date",
            "Role": "Role",
            "Last Login": "Last Login",
            "Admin": "Admin",
            "User": "User",
            "Yes": "Yes",
            "No": "No",
            "URL": "URL",
            "Secret": "Secret",
            "Active": "Active",
            "Is active": "Is active",
            "Language": "Language",

            "Are you sure?": "Are you sure?",
            "This will delete the campaign. This can't be undone!": "This will delete the campaign. This can't be undone!",
            "Delete Campaign": "Delete Campaign",
            "Campaign Deleted!": "Campaign Deleted!",
            "This campaign has been deleted!": "This campaign has been deleted!",
            "Gophish will stop processing events for this campaign": "Gophish will stop processing events for this campaign",
            "Complete Campaign": "Complete Campaign",
            "Campaign Completed!": "Campaign Completed!",
            "This campaign has been completed!": "This campaign has been completed!",
            "Campaign Scheduled!": "Campaign Scheduled!",
            "This campaign has been scheduled for launch!": "This campaign has been scheduled for launch!",
            "Settings Updated Successfully": "Settings Updated Successfully",
            "Group added successfully!": "Group added successfully!",
            "Group updated successfully!": "Group updated successfully!",
            "Template added successfully!": "Template added successfully!",
            "Template updated successfully!": "Template updated successfully!",
            "Page added successfully!": "Page added successfully!",
            "Page updated successfully!": "Page updated successfully!",
            "Profile added successfully!": "Profile added successfully!",
            "Profile updated successfully!": "Profile updated successfully!",
            "User added successfully!": "User added successfully!",
            "User updated successfully!": "User updated successfully!",
            "Webhook added successfully!": "Webhook added successfully!",
            "Webhook updated successfully!": "Webhook updated successfully!",

            "Recent Campaigns": "Recent Campaigns",
            "View All": "View All",
            "No campaigns created yet. Let's create one!": "No campaigns created yet. Let's create one!",
            "Phishing Success Overview": "Phishing Success Overview",
            "% of Success": "% of Success",

            "New Campaign": "New Campaign",
            "Active Campaigns": "Active Campaigns",
            "Archived Campaigns": "Archived Campaigns",
            "No archived campaigns.": "No archived campaigns.",
            "Campaign name": "Campaign name",
            "Email Template:": "Email Template:",
            "Template Name": "Template Name",
            "Landing Page:": "Landing Page:",
            "Landing Page": "Landing Page",
            "Launch Date": "Launch Date",
            "Send Emails By (Optional)": "Send Emails By (Optional)",
            "Sending Profile:": "Sending Profile:",
            "Sending Profile": "Sending Profile",
            "Send Test Email": "Send Test Email",
            "Groups:": "Groups:",
            "Launch Campaign": "Launch Campaign",
            "Launch": "Launch",
            "Send Test Email to:": "Send Test Email to:",
            "First Name": "First Name",
            "Last Name": "Last Name",
            "Email": "Email",
            "Position": "Position",
            "Send": "Send",

            "Results for": "Results for",
            "Export CSV": "Export CSV",
            "Results": "Results",
            "Raw Events": "Raw Events",
            "Campaign Timeline": "Campaign Timeline",
            "Targets Map": "Targets Map",
            "Details": "Details",
            "Result ID": "Result ID",
            "Reported": "Reported",
            "Timeline for": "Timeline for",
            "Replay Credentials": "Replay Credentials",
            "View Details": "View Details",
            "Scheduled to send at": "Scheduled to send at",
            "Where do you want the credentials submitted to?": "Where do you want the credentials submitted to?",

            "Email Sent": "Email Sent",
            "Emails Sent": "Emails Sent",
            "Email Opened": "Email Opened",
            "Clicked Link": "Clicked Link",
            "Submitted Data": "Submitted Data",
            "Email Reported": "Email Reported",
            "Error Sending Email": "Error Sending Email",
            "In progress": "In progress",
            "Queued": "Queued",
            "Completed": "Completed",
            "Sending": "Sending",
            "Retrying": "Retrying",
            "Scheduled": "Scheduled",
            "Campaign Created": "Campaign Created",
            "Unknown": "Unknown",

            "New Group": "New Group",
            "# of Members": "# of Members",
            "Group name": "Group name",
            "Bulk Import Users": "Bulk Import Users",
            "Download CSV Template": "Download CSV Template",
            "Add": "Add",
            "No groups created yet. Let's create one!": "No groups created yet. Let's create one!",

            "New Template": "New Template",
            "Envelope Sender:": "Envelope Sender:",
            "Subject:": "Subject:",
            "Import Email": "Import Email",
            "Add Tracking Image": "Add Tracking Image",
            "Add Files": "Add Files",
            "Attachments": "Attachments",
            "Text": "Text",
            "HTML": "HTML",
            "No templates yet. Let's create one!": "No templates yet. Let's create one!",

            "New Page": "New Page",
            "New Landing Page": "New Landing Page",
            "Page name": "Page name",
            "Import Site": "Import Site",
            "Capture Submitted Data": "Capture Submitted Data",
            "Capture Passwords": "Capture Passwords",
            "Redirect to:": "Redirect to:",
            "No pages created yet. Let's create one!": "No pages created yet. Let's create one!",

            "New Profile": "New Profile",
            "New Sending Profile": "New Sending Profile",
            "Interface Type:": "Interface Type:",
            "SMTP From:": "SMTP From:",
            "Host:": "Host:",
            "Username:": "Username:",
            "Password:": "Password:",
            "Ignore Certificate Errors:": "Ignore Certificate Errors",
            "Custom Headers:": "Custom Headers:",
            "Header": "Header",
            "Value": "Value",
            "Add Header": "Add Header",
            "No profiles created yet. Let's create one!": "No profiles created yet. Let's create one!",

            "Settings": "Settings",
            "UI Settings": "UI Settings",
            "Reporting Settings": "Reporting Settings",
            "API Key:": "API Key:",
            "Show campaign results map": "Show campaign results map",
            "Enable Email Account Monitoring": "Enable Email Account Monitoring",
            "IMAP Host:": "IMAP Host:",
            "IMAP Port:": "IMAP Port:",
            "IMAP Username:": "IMAP Username:",
            "IMAP Password:": "IMAP Password:",
            "Use TLS:": "Use TLS:",
            "Folder:": "Folder:",
            "Polling frequency:": "Polling frequency:",
            "Restrict to domain:": "Restrict to domain:",
            "Delete campaigns emails:": "Delete campaigns emails:",
            "Last succesful login:": "Last succesful login:",
            "Advanced Settings": "Advanced Settings",
            "Test Settings": "Test Settings",

            "New User": "New User",
            "New Webhook": "New Webhook",
            "Add or Edit Webhook": "Add or Edit Webhook",
            "Title": "Title",
            "Url": "Url",
            "Modify System": "Modify System"
        },
        zh_CN: {
            "Dashboard": "仪表盘",
            "Campaigns": "钓鱼战役",
            "Users & Groups": "用户与组",
            "Email Templates": "邮件模板",
            "Landing Pages": "钓鱼页面",
            "Sending Profiles": "发信配置",
            "Account Settings": "账户设置",
            "User Management": "用户管理",
            "Webhooks": "Webhooks 钩子",
            "User Guide": "使用手册",
            "API Documentation": "API 文档",
            "Login": "登录",
            "Logout": "退出登录",
            "Sign in": "登录",
            "Please sign in": "请登录 Gophish",
            "Username": "用户名",
            "Password": "密码",
            "Old Password": "原密码",
            "New Password": "新密码",
            "Confirm New Password": "确认新密码",
            "Confirm Password": "确认密码",
            "Reset Your Password": "重置您的密码",
            "Save Password": "保存密码",
            "Reset": "重置",
            "Save": "保存",
            "Save changes": "保存修改",
            "Cancel": "取消",
            "Close": "关闭",
            "Delete": "删除",
            "Edit": "编辑",
            "Back": "返回",
            "Refresh": "刷新",
            "Refreshing": "正在刷新",
            "Complete": "标记完成",
            "Completed!": "已完成！",
            "Actions": "操作",
            "Name": "名称",
            "Status": "状态",
            "Created Date": "创建时间",
            "Last Modified Date": "最后修改时间",
            "Modified Date": "修改时间",
            "Role": "角色",
            "Last Login": "最后登录",
            "Admin": "管理员",
            "User": "普通用户",
            "Yes": "是",
            "No": "否",
            "URL": "目标 URL",
            "Secret": "密钥 (Secret)",
            "Active": "启用",
            "Is active": "是否启用",
            "Language": "语言",

            "Are you sure?": "您确定要继续吗？",
            "This will delete the campaign. This can't be undone!": "这将彻底删除该战役，操作不可恢复！",
            "Delete Campaign": "删除战役",
            "Campaign Deleted!": "战役已删除！",
            "This campaign has been deleted!": "该钓鱼战役已成功删除！",
            "Gophish will stop processing events for this campaign": "Gophish 将停止处理此战役的后续事件",
            "Complete Campaign": "完成战役",
            "Campaign Completed!": "战役已结束！",
            "This campaign has been completed!": "该钓鱼战役已被成功标记为完成！",
            "Campaign Scheduled!": "战役已创建！",
            "This campaign has been scheduled for launch!": "该钓鱼战役已加入计划并准备启动！",
            "Settings Updated Successfully": "设置已成功更新",
            "Group added successfully!": "用户组添加成功！",
            "Group updated successfully!": "用户组更新成功！",
            "Template added successfully!": "邮件模板添加成功！",
            "Template updated successfully!": "邮件模板更新成功！",
            "Page added successfully!": "钓鱼页面添加成功！",
            "Page updated successfully!": "钓鱼页面更新成功！",
            "Profile added successfully!": "发信配置添加成功！",
            "Profile updated successfully!": "发信配置更新成功！",
            "User added successfully!": "用户添加成功！",
            "User updated successfully!": "用户更新成功！",
            "Webhook added successfully!": "Webhook 添加成功！",
            "Webhook updated successfully!": "Webhook 更新成功！",

            "Recent Campaigns": "近期战役",
            "View All": "查看全部",
            "No campaigns created yet. Let's create one!": "暂无创建的战役，立即新建一个吧！",
            "Phishing Success Overview": "钓鱼演练综合成效走势",
            "% of Success": "中招率 (%)",

            "New Campaign": "新建战役",
            "Active Campaigns": "进行中的战役",
            "Archived Campaigns": "已归档的战役",
            "No archived campaigns.": "暂无已归档的战役。",
            "Campaign name": "战役名称",
            "Email Template:": "邮件模板:",
            "Template Name": "选择邮件模板",
            "Landing Page:": "钓鱼页面:",
            "Landing Page": "选择钓鱼页面",
            "Launch Date": "启动时间",
            "Send Emails By (Optional)": "截止发送时间 (可选)",
            "Sending Profile:": "发信配置:",
            "Sending Profile": "选择发信配置",
            "Send Test Email": "发送测试邮件",
            "Groups:": "目标用户组:",
            "Launch Campaign": "启动战役",
            "Launch": "立即启动",
            "Send Test Email to:": "测试邮件接收人:",
            "First Name": "名 (First Name)",
            "Last Name": "姓 (Last Name)",
            "Email": "电子邮箱",
            "Position": "职位",
            "Send": "发送",

            "Results for": "战役演练详情: ",
            "Export CSV": "导出 CSV",
            "Results": "演练统计结果",
            "Raw Events": "原始事件流水",
            "Campaign Timeline": "战役事件时间轴",
            "Targets Map": "受害者地理分布图",
            "Details": "目标受害者详情列表",
            "Result ID": "结果编号",
            "Reported": "已上报",
            "Timeline for": "受害者事件时间轴 - ",
            "Replay Credentials": "重放提交数据",
            "View Details": "查看详细参数",
            "Scheduled to send at": "计划发送时间: ",
            "Where do you want the credentials submitted to?": "请输入要将捕获凭据提交的目标 URL:",

            "Email Sent": "已发信",
            "Emails Sent": "邮件已发出",
            "Email Opened": "已读信",
            "Clicked Link": "已点链接",
            "Submitted Data": "已提凭据",
            "Email Reported": "已上报",
            "Error Sending Email": "发信错误",
            "In progress": "进行中",
            "Queued": "队列中",
            "Completed": "已完成",
            "Sending": "正在发送",
            "Retrying": "重试中",
            "Scheduled": "已计划",
            "Campaign Created": "战役已创建",
            "Unknown": "未知",

            "New Group": "新建用户组",
            "# of Members": "成员总数",
            "Group name": "用户组名称",
            "Bulk Import Users": "批量导入用户 (CSV)",
            "Download CSV Template": "下载 CSV 模板",
            "Add": "添加",
            "No groups created yet. Let's create one!": "暂无用户组，立即新建一个吧！",

            "New Template": "新建模板",
            "Envelope Sender:": "信封发件人 (Envelope Sender):",
            "Subject:": "邮件主题:",
            "Import Email": "导入现有邮件 (EML / Raw)",
            "Add Tracking Image": "嵌入跟踪隐形像素",
            "Add Files": "添加附件",
            "Attachments": "附件列表",
            "Text": "纯文本",
            "HTML": "HTML 富文本",
            "No templates yet. Let's create one!": "暂无邮件模板，立即新建一个吧！",

            "New Page": "新建页面",
            "New Landing Page": "新建钓鱼页面",
            "Page name": "页面名称",
            "Import Site": "克隆外部网站",
            "Capture Submitted Data": "捕获表单提交数据",
            "Capture Passwords": "捕获明文密码",
            "Redirect to:": "跳转目标地址 (Redirect to):",
            "No pages created yet. Let's create one!": "暂无钓鱼页面，立即新建一个吧！",

            "New Profile": "新建配置",
            "New Sending Profile": "新建发信配置",
            "Interface Type:": "发信类型:",
            "SMTP From:": "发件人邮箱 (SMTP From):",
            "Host:": "SMTP 服务器主机与端口:",
            "Username:": "SMTP 账号:",
            "Password:": "SMTP 密码:",
            "Ignore Certificate Errors:": "忽略证书错误 (支持自签名)",
            "Custom Headers:": "自定义邮件头 (Custom Headers):",
            "Header": "邮件头名称",
            "Value": "邮件头内容",
            "Add Header": "添加邮件头",
            "No profiles created yet. Let's create one!": "暂无发信配置，立即新建一个吧！",

            "Settings": "系统与账户设置",
            "UI Settings": "界面外观设置",
            "Reporting Settings": "举报邮箱联动设置 (IMAP)",
            "API Key:": "API 访问密钥:",
            "Show campaign results map": "在战役结果中显示 IP 地理分布地图",
            "Enable Email Account Monitoring": "启用 IMAP 钓鱼举报监控",
            "IMAP Host:": "IMAP 服务器地址:",
            "IMAP Port:": "IMAP 端口号:",
            "IMAP Username:": "IMAP 账号:",
            "IMAP Password:": "IMAP 密码:",
            "Use TLS:": "使用 TLS 加密:",
            "Folder:": "邮件文件夹 (Folder):",
            "Polling frequency:": "轮询频率 (秒):",
            "Restrict to domain:": "仅处理指定域名的举报:",
            "Delete campaigns emails:": "举报后自动从邮箱删除该邮件:",
            "Last succesful login:": "最近一次成功连接:",
            "Advanced Settings": "高级参数设置",
            "Test Settings": "测试连接",

            "New User": "新建用户",
            "New Webhook": "新建 Webhook",
            "Add or Edit Webhook": "添加或编辑 Webhook",
            "Title": "标题 / 备注",
            "Url": "推送目标 URL",
            "Modify System": "系统管理权限"
        }
    };

    var dataTablesLang = {
        en_US: {
            "sEmptyTable": "No data available in table",
            "sInfo": "Showing _START_ to _END_ of _TOTAL_ entries",
            "sInfoEmpty": "Showing 0 to 0 of 0 entries",
            "sInfoFiltered": "(filtered from _MAX_ total entries)",
            "sInfoPostFix": "",
            "sInfoThousands": ",",
            "sLengthMenu": "Show _MENU_ entries",
            "sLoadingRecords": "Loading...",
            "sProcessing": "Processing...",
            "sSearch": "Search:",
            "sZeroRecords": "No matching records found",
            "oPaginate": {
                "sFirst": "First",
                "sLast": "Last",
                "sNext": "Next",
                "sPrevious": "Previous"
            }
        },
        zh_CN: {
            "sEmptyTable": "表中暂无可用数据",
            "sInfo": "显示第 _START_ 至 _END_ 项结果，共 _TOTAL_ 项",
            "sInfoEmpty": "显示 0 至 0 项结果，共 0 项",
            "sInfoFiltered": "(由 _MAX_ 项结果过滤)",
            "sInfoPostFix": "",
            "sInfoThousands": ",",
            "sLengthMenu": "每页显示 _MENU_ 项",
            "sLoadingRecords": "正在加载...",
            "sProcessing": "正在处理...",
            "sSearch": "搜索过滤:",
            "sZeroRecords": "没有找到匹配的记录",
            "oPaginate": {
                "sFirst": "首页",
                "sLast": "末页",
                "sNext": "下页",
                "sPrevious": "上页"
            }
        }
    };

    var i18n = {
        currentLang: DEFAULT_LANG,

        init: function () {
            var stored = localStorage.getItem(STORAGE_KEY);
            if (stored && (stored === 'en_US' || stored === 'zh_CN')) {
                this.currentLang = stored;
            } else {
                this.currentLang = DEFAULT_LANG;
                localStorage.setItem(STORAGE_KEY, this.currentLang);
            }
            this.setupDataTablesDefaults();
        },

        getLang: function () {
            return this.currentLang;
        },

        setLang: function (lang) {
            if (lang !== 'en_US' && lang !== 'zh_CN') {
                return;
            }
            this.currentLang = lang;
            localStorage.setItem(STORAGE_KEY, lang);
            location.reload();
        },

        toggleLang: function () {
            var next = this.currentLang === 'zh_CN' ? 'en_US' : 'zh_CN';
            this.setLang(next);
        },

        t: function (key, defaultText) {
            var dict = translations[this.currentLang];
            if (dict && typeof dict[key] !== 'undefined') {
                return dict[key];
            }
            return defaultText !== undefined ? defaultText : key;
        },

        setupDataTablesDefaults: function () {
            if ($.fn && $.fn.dataTable) {
                $.extend(true, $.fn.dataTable.defaults, {
                    language: dataTablesLang[this.currentLang] || dataTablesLang.zh_CN
                });
            }
        },

        translateDOM: function (context) {
            var self = this;
            var root = context ? $(context) : $(document);

            // Update language toggle button label
            $('#lang-toggle-btn').html(
                self.currentLang === 'zh_CN'
                    ? '<i class="fa fa-globe"></i> 中文 (切换 En)'
                    : '<i class="fa fa-globe"></i> English (切中文)'
            );

            // 1. Elements with data-i18n
            root.find('[data-i18n]').each(function () {
                var $el = $(this);
                var key = $el.attr('data-i18n');
                var translated = self.t(key);
                if ($el.children().length > 0) {
                    $el.contents().filter(function () {
                        return this.nodeType === 3 && $.trim(this.nodeValue) !== '';
                    }).each(function () {
                        this.nodeValue = ' ' + translated + ' ';
                    });
                } else {
                    $el.text(translated);
                }
            });

            // 2. Placeholder translation
            root.find('[data-i18n-placeholder]').each(function () {
                var $el = $(this);
                var key = $el.attr('data-i18n-placeholder');
                $el.attr('placeholder', self.t(key));
            });

            // 3. Title / Tooltip translation
            root.find('[data-i18n-title]').each(function () {
                var $el = $(this);
                var key = $el.attr('data-i18n-title');
                $el.attr('title', self.t(key));
            });

            // 4. Automatic translation for common UI elements if zh_CN
            if (this.currentLang === 'zh_CN') {
                this.applyAutoTranslations(root);
            }
        },

        applyAutoTranslations: function (root) {
            var self = this;
            // Translate buttons
            root.find('button, a.btn').each(function () {
                var $btn = $(this);
                if ($btn.attr('data-i18n') || $btn.closest('.dataTables_paginate').length > 0) {
                    return;
                }
                var text = $.trim($btn.clone().children().remove().end().text());
                if (text && translations.zh_CN[text]) {
                    $btn.contents().filter(function () {
                        return this.nodeType === 3 && $.trim(this.nodeValue) === text;
                    }).each(function () {
                        this.nodeValue = ' ' + self.t(text) + ' ';
                    });
                }
            });

            // Translate headings, labels, and table headers
            root.find('h1, h2, h3, h4, label, th').each(function () {
                var $el = $(this);
                if ($el.attr('data-i18n')) {
                    return;
                }
                var text = $.trim($el.clone().children().remove().end().text());
                if (text && translations.zh_CN[text]) {
                    $el.contents().filter(function () {
                        return this.nodeType === 3 && $.trim(this.nodeValue) === text;
                    }).each(function () {
                        this.nodeValue = ' ' + self.t(text) + ' ';
                    });
                }
            });

            // Translate common alerts
            root.find('.alert').each(function () {
                var $el = $(this);
                var text = $.trim($el.clone().children().remove().end().text());
                if (text && translations.zh_CN[text]) {
                    $el.contents().filter(function () {
                        return this.nodeType === 3 && $.trim(this.nodeValue) === text;
                    }).each(function () {
                        this.nodeValue = ' ' + self.t(text) + ' ';
                    });
                }
            });
        }
    };

    i18n.init();
    window.i18n = i18n;

    $(document).ready(function () {
        i18n.translateDOM();
    });

})(window, jQuery);
