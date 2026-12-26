/**
 * Gophish i18n module - Supports English and Simplified Chinese (Enhanced Edition)
 */
(function (window, $) {
    'use strict';

    var STORAGE_KEY = 'gophish_language';
    var DEFAULT_LANG = 'zh_CN'; // Default to Chinese

    // 1. Moment.js Chinese locale definition
    if (typeof moment !== 'undefined') {
        moment.defineLocale('zh-cn', {
            months: '一月_二月_三月_四月_五月_六月_七月_八月_九月_十月_十一月_十二月'.split('_'),
            monthsShort: '1月_2月_3月_4月_5月_6月_7月_8月_9月_10月_11月_12月'.split('_'),
            weekdays: '星期日_星期一_星期二_星期三_星期四_星期五_星期六'.split('_'),
            weekdaysShort: '周日_周一_周二_周三_周四_周五_周六'.split('_'),
            weekdaysMin: '日_一_二_三_四_五_六'.split('_'),
            longDateFormat: {
                LT: 'HH:mm',
                LTS: 'HH:mm:ss',
                L: 'YYYY/MM/DD',
                LL: 'YYYY年M月D日',
                LLL: 'YYYY年M月D日Ah点mm分',
                LLLL: 'YYYY年M月D日ddddAh点mm分',
                l: 'YYYY/M/D',
                ll: 'YYYY年M月D日',
                lll: 'YYYY年M月D日 HH:mm',
                llll: 'YYYY年M月D日dddd HH:mm'
            },
            meridiemParse: /凌晨|早上|上午|中午|下午|晚上/,
            meridiemHour: function (hour, meridiem) {
                if (hour === 12) {
                    hour = 0;
                }
                if (meridiem === '凌晨' || meridiem === '早上' || meridiem === '上午') {
                    return hour;
                } else if (meridiem === '下午' || meridiem === '晚上') {
                    return hour + 12;
                } else {
                    return hour >= 11 ? hour : hour + 12;
                }
            },
            meridiem: function (hour, minute, isLower) {
                var hm = hour * 100 + minute;
                if (hm < 600) {
                    return '凌晨';
                } else if (hm < 900) {
                    return '早上';
                } else if (hm < 1130) {
                    return '上午';
                } else if (hm < 1230) {
                    return '中午';
                } else if (hm < 1800) {
                    return '下午';
                } else {
                    return '晚上';
                }
            },
            calendar: {
                sameDay: '[今天]LT',
                nextDay: '[明天]LT',
                nextWeek: '[下]ddddLT',
                lastDay: '[昨天]LT',
                lastWeek: '[上]ddddLT',
                sameElse: 'L'
            },
            dayOfMonthOrdinalParse: /\d{1,2}(日|月|周)/,
            ordinal: function (number, period) {
                switch (period) {
                    case 'd':
                    case 'D':
                    case 'DDD':
                        return number + '日';
                    case 'M':
                        return number + '月';
                    case 'w':
                    case 'W':
                        return number + '周';
                    default:
                        return number;
                }
            },
            relativeTime: {
                future: '%s内',
                past: '%s前',
                s: '几秒',
                ss: '%d 秒',
                m: '1 分钟',
                mm: '%d 分钟',
                h: '1 小时',
                hh: '%d 小时',
                d: '1 天',
                dd: '%d 天',
                M: '1 个月',
                MM: '%d 个月',
                y: '1 年',
                yy: '%d 年'
            }
        });
    }

    var translations = {
        en_US: {
            // Navigation & Header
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
            "OK": "OK",
            "Submit": "Submit",
            "URL": "URL",
            "Secret": "Secret",
            "Active": "Active",
            "Is active": "Is active",
            "Language": "Language",

            // Modals & Titles
            "New Campaign": "New Campaign",
            "Edit Campaign": "Edit Campaign",
            "Copy Campaign": "Copy Campaign",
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
            "Sending": "Sending",
            "Email Sent!": "Email Sent!",

            "Results for": "Results for ",
            "Results for ": "Results for ",
            "Export CSV": "Export CSV",
            "Results": "Results",
            "Raw Events": "Raw Events",
            "Campaign Timeline": "Campaign Timeline",
            "Targets Map": "Targets Map",
            "Details": "Details",
            "Result ID": "Result ID",
            "Reported": "Reported",
            "Timeline for": "Timeline for ",
            "Timeline for ": "Timeline for ",
            "Replay Credentials": "Replay Credentials",
            "View Details": "View Details",
            "Scheduled to send at": "Scheduled to send at ",
            "Scheduled to send at ": "Scheduled to send at ",
            "Where do you want the credentials submitted to?": "Where do you want the credentials submitted to?",
            "Parameter": "Parameter",
            "Value(s)": "Value(s)",
            "Event": "Event",

            // Statuses
            "Email Sent": "Email Sent",
            "Emails Sent": "Emails Sent",
            "Email Opened": "Email Opened",
            "Clicked Link": "Clicked Link",
            "Submitted Data": "Submitted Data",
            "Email Reported": "Email Reported",
            "Error Sending Email": "Error Sending Email",
            "Error": "Error",
            "In progress": "In progress",
            "Queued": "Queued",
            "Completed": "Completed",
            "Retrying": "Retrying",
            "Scheduled": "Scheduled",
            "Campaign Created": "Campaign Created",
            "Unknown": "Unknown",

            // Groups
            "New Group": "New Group",
            "Edit Group": "Edit Group",
            "# of Members": "# of Members",
            "Group name": "Group name",
            "Bulk Import Users": "Bulk Import Users",
            "Download CSV Template": "Download CSV Template",
            "Add": "Add",
            "No groups created yet. Let's create one!": "No groups created yet. Let's create one!",
            "Group added successfully!": "Group added successfully!",
            "Group updated successfully!": "Group updated successfully!",
            "Group Deleted!": "Group Deleted!",
            "This group has been deleted!": "This group has been deleted!",
            "This will delete the group. This can't be undone!": "This will delete the group. This can't be undone!",
            "Error fetching group": "Error fetching group",
            "Error fetching groups": "Error fetching groups",
            "Unsupported file extension (use .csv or .txt)": "Unsupported file extension (use .csv or .txt)",

            // Templates
            "New Template": "New Template",
            "Edit Template": "Edit Template",
            "Save Template": "Save Template",
            "Template name": "Template name",
            "Envelope Sender:": "Envelope Sender:",
            "Subject:": "Subject:",
            "Email Subject": "Email Subject",
            "Import Email": "Import Email",
            "Add Tracking Image": "Add Tracking Image",
            "Add Files": "Add Files",
            "Attachments": "Attachments",
            "Text": "Text",
            "HTML": "HTML",
            "Email Content:": "Email Content:",
            "Change Links to Point to Landing Page": "Change Links to Point to Landing Page",
            "No templates yet. Let's create one!": "No templates yet. Let's create one!",
            "Template added successfully!": "Template added successfully!",
            "Template updated successfully!": "Template updated successfully!",
            "Template edited successfully!": "Template edited successfully!",
            "Template Deleted!": "Template Deleted!",
            "This template has been deleted!": "This template has been deleted!",
            "This will delete the template. This can't be undone!": "This will delete the template. This can't be undone!",
            "Error fetching templates": "Error fetching templates",

            // Landing Pages
            "New Page": "New Page",
            "New Landing Page": "New Landing Page",
            "Edit Landing Page": "Edit Landing Page",
            "Save Page": "Save Page",
            "Page name": "Page name",
            "Import Site": "Import Site",
            "Import": "Import",
            "Capture Submitted Data": "Capture Submitted Data",
            "Capture Passwords": "Capture Passwords",
            "Redirect to:": "Redirect to:",
            "No pages created yet. Let's create one!": "No pages created yet. Let's create one!",
            "Page added successfully!": "Page added successfully!",
            "Page updated successfully!": "Page updated successfully!",
            "Page edited successfully!": "Page edited successfully!",
            "Landing Page Deleted!": "Landing Page Deleted!",
            "This landing page has been deleted!": "This landing page has been deleted!",
            "This will delete the landing page. This can't be undone!": "This will delete the landing page. This can't be undone!",
            "Error fetching pages": "Error fetching pages",
            "No URL Specified!": "No URL Specified!",
            "Warning: Credentials are currently not encrypted. This means that captured passwords are stored in the database as cleartext. Be careful with this!": "Warning: Credentials are currently not encrypted. This means that captured passwords are stored in the database as cleartext. Be careful with this!",

            // Sending Profiles
            "New Profile": "New Profile",
            "New Sending Profile": "New Sending Profile",
            "Edit Profile": "Edit Profile",
            "Save Profile": "Save Profile",
            "Profile name": "Profile name",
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
            "Profile added successfully!": "Profile added successfully!",
            "Profile updated successfully!": "Profile updated successfully!",
            "Profile edited successfully!": "Profile edited successfully!",
            "Profile Deleted!": "Profile Deleted!",
            "This profile has been deleted!": "This profile has been deleted!",
            "This will delete the sending profile. This can't be undone!": "This will delete the sending profile. This can't be undone!",
            "Error fetching profiles": "Error fetching profiles",

            // Settings
            "Settings": "Settings",
            "UI Settings": "UI Settings",
            "Reporting Settings": "Reporting Settings",
            "API Key:": "API Key:",
            "Show campaign results map": "Show campaign results map",
            "Enable Email Account Monitoring": "Enable Email Account Monitoring",
            "Monitor an IMAP account for emails reported by users.": "Monitor an IMAP account for emails reported by users.",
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
            "Settings Updated Successfully": "Settings Updated Successfully",
            "Gophish version": "Gophish version",
            "Leave blank for default of INBOX.": "Leave blank for default of INBOX.",
            "Leave blank for default of every 60 seconds.": "Leave blank for default of every 60 seconds.",
            "e.g. widgets.com. Leave blank for all domains.": "e.g. widgets.com. Leave blank for all domains.",
            "Checking...": "Checking...",
            "No IMAP Host specified": "No IMAP Host specified",
            "No IMAP Port specified": "No IMAP Port specified",
            "Invalid IMAP Port": "Invalid IMAP Port",
            "Successfully updated IMAP settings.": "Successfully updated IMAP settings.",
            "Unable to update IMAP settings.": "Unable to update IMAP settings.",
            "Connected to IMAP server successfully!": "Connected to IMAP server successfully!",
            "Unable to connect to IMAP server.": "Unable to connect to IMAP server.",
            "New passwords do not match": "New passwords do not match",
            "New password must be at least 8 characters long": "New password must be at least 8 characters long",
            "Please fill out all fields": "Please fill out all fields",

            // Users
            "New User": "New User",
            "Edit User": "Edit User",
            "User added successfully!": "User added successfully!",
            "User updated successfully!": "User updated successfully!",
            "User Deleted!": "User Deleted!",
            "This user has been deleted!": "This user has been deleted!",
            "Require the user to set a new password": "Require the user to set a new password",
            "Account Locked": "Account Locked",
            "Error fetching user": "Error fetching user",
            "Error fetching users": "Error fetching users",
            "Passwords must match.": "Passwords must match.",
            "Unable to Delete User": "Unable to Delete User",
            "cannot be deleted.": "cannot be deleted.",
            "The user account": "The user account",
            "Swap User": "Swap User",
            "Home": "Home",
            "Success!": "Success!",
            "You will be logged out of your account and logged in as": "You will be logged out of your account and logged in as",
            "Successfully changed to user": "Successfully changed to user",
            "Failed to change to user": "Failed to change to user",

            // Webhooks
            "New Webhook": "New Webhook",
            "Edit Webhook": "Edit Webhook",
            "Add or Edit Webhook": "Add or Edit Webhook",
            "Title": "Title",
            "Url": "Url",
            "Modify System": "Modify System",
            "Ping": "Ping",
            "Ping Sent!": "Ping Sent!",
            "Webhook added successfully!": "Webhook added successfully!",
            "Webhook updated successfully!": "Webhook updated successfully!",
            "Webhook Deleted!": "Webhook Deleted!",
            "This webhook has been deleted!": "This webhook has been deleted!",
            "This will delete the webhook. This can't be undone!": "This will delete the webhook. This can't be undone!",
            "Error fetching webhook": "Error fetching webhook",
            "Error fetching webhooks": "Error fetching webhooks",

            // Campaigns general
            "Recent Campaigns": "Recent Campaigns",
            "View All": "View All",
            "View Results": "View Results",
            "No campaigns created yet. Let's create one!": "No campaigns created yet. Let's create one!",
            "Phishing Success Overview": "Phishing Success Overview",
            "% of Success": "% of Success",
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
            "This will schedule the campaign to be launched.": "This will schedule the campaign to be launched.",
            "Error fetching campaigns": "Error fetching campaigns",
            "No groups found!": "No groups found!",
            "No templates found!": "No templates found!",
            "No pages found!": "No pages found!",
            "No profiles found!": "No profiles found!",
            "Select Groups": "Select Groups",
            "Select an Email Template": "Select an Email Template",
            "Select a Template": "Select a Template",
            "Select a Landing Page": "Select a Landing Page",
            "Select a Sending Profile": "Select a Sending Profile",
            "Copy of ": "Copy of ",

            // Stats Tooltips
            "Scheduled to start: ": "Scheduled to start: ",
            "Launch Date: ": "Launch Date: ",
            "Number of recipients: ": "Number of recipients: ",
            "Emails opened: ": "Emails opened: ",
            "Emails clicked: ": "Emails clicked: ",
            "Submitted Credentials: ": "Submitted Credentials: ",
            "Errors : ": "Errors : ",
            "Reported : ": "Reported : ",

            // Password strength
            "Very Weak": "Very Weak",
            "Weak": "Weak",
            "Good": "Good",
            "Very Good": "Very Good",

            // Tooltips
            "Supports CSV files": "Supports CSV files",
            "Location of Gophish listener (must be reachable by targets!)": "Location of Gophish listener (must be reachable by targets!)",
            "If specified, Gophish will send emails evenly between the campaign launch and this date.": "If specified, Gophish will send emails evenly between the campaign launch and this date.",
            "If the landing page contains a form, submitted input (except passwords!) will be captured.": "If the landing page contains a form, submitted input (except passwords!) will be captured.",
            "This option lets you redirect the user to a page after credentials are submitted.": "This option lets you redirect the user to a page after credentials are submitted.",
            "This sender is shown to the user by most email clients. Defaults to the SMTP From as defined in the Sending Profile.": "This sender is shown to the user by most email clients. Defaults to the SMTP From as defined in the Sending Profile.",
            "Set this to an email address from your sending domain to bypass SPF-checks. You can set the Envelope Sender in Email Templates. The Envelope Sender is shown to the user.": "Set this to an email address from your sending domain to bypass SPF-checks. You can set the Envelope Sender in Email Templates. The Envelope Sender is shown to the user.",
            "Ignore common certificate errors such as self-signed certs (exposes you to MiTM attacks - use carefully!)": "Ignore common certificate errors such as self-signed certs (exposes you to MiTM attacks - use carefully!)",
            "How often to check for new emails. 30 seconds minimum.": "How often to check for new emails. 30 seconds minimum.",
            "Only check emails reported from the supplied domain.": "Only check emails reported from the supplied domain.",
            "Delete campaign emails after they've been reported.": "Delete campaign emails after they've been reported.",
            "Data is sent only to the active webhooks": "Data is sent only to the active webhooks"
        },
        zh_CN: {
            // Navigation & Header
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
            "Refreshing": "正在刷新...",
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
            "OK": "确定",
            "Submit": "提交",
            "URL": "目标 URL",
            "Secret": "密钥 (Secret)",
            "Active": "启用",
            "Is active": "是否启用",
            "Language": "语言",

            // Modals & Titles
            "New Campaign": "新建战役",
            "Edit Campaign": "编辑战役",
            "Copy Campaign": "复制战役",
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
            "Sending": "正在发送...",
            "Email Sent!": "测试邮件发送成功！",

            "Results for": "战役演练详情: ",
            "Results for ": "战役演练详情: ",
            "Export CSV": "导出 CSV",
            "Results": "演练统计结果",
            "Raw Events": "原始事件流水",
            "Campaign Timeline": "战役事件时间轴",
            "Targets Map": "受害者地理分布图",
            "Details": "目标受害者详情列表",
            "Result ID": "结果编号",
            "Reported": "已上报",
            "Timeline for": "受害者事件时间轴 - ",
            "Timeline for ": "受害者事件时间轴 - ",
            "Replay Credentials": "重放提交数据",
            "View Details": "查看详细参数",
            "Scheduled to send at": "计划发送时间: ",
            "Scheduled to send at ": "计划发送时间: ",
            "Where do you want the credentials submitted to?": "请输入要将捕获凭据提交的目标 URL 地址:",
            "Parameter": "参数名称",
            "Value(s)": "参数内容",
            "Event": "事件类型",

            // Statuses
            "Email Sent": "已发信",
            "Emails Sent": "邮件已发出",
            "Email Opened": "已读信",
            "Clicked Link": "已点链接",
            "Submitted Data": "已提凭据",
            "Email Reported": "已上报",
            "Error Sending Email": "发信错误",
            "Error": "错误",
            "In progress": "进行中",
            "Queued": "队列中",
            "Completed": "已完成",
            "Retrying": "重试中",
            "Scheduled": "已计划",
            "Campaign Created": "战役已创建",
            "Unknown": "未知",

            // Groups
            "New Group": "新建用户组",
            "Edit Group": "编辑用户组",
            "# of Members": "成员总数",
            "Group name": "用户组名称",
            "Bulk Import Users": "批量导入用户 (CSV)",
            "Download CSV Template": "下载 CSV 模板",
            "Add": "添加",
            "No groups created yet. Let's create one!": "暂无用户组，立即新建一个吧！",
            "Group added successfully!": "用户组添加成功！",
            "Group updated successfully!": "用户组更新成功！",
            "Group Deleted!": "用户组已删除！",
            "This group has been deleted!": "该用户组已成功删除！",
            "This will delete the group. This can't be undone!": "这将彻底删除该用户组，操作不可恢复！",
            "Error fetching group": "获取用户组详情失败",
            "Error fetching groups": "获取用户组列表失败",
            "Unsupported file extension (use .csv or .txt)": "不支持的文件格式 (请使用 .csv 或 .txt 文件)！",

            // Templates
            "New Template": "新建模板",
            "Edit Template": "编辑模板",
            "Save Template": "保存模板",
            "Template name": "模板名称",
            "Envelope Sender:": "信封发件人 (Envelope Sender):",
            "Subject:": "邮件主题:",
            "Email Subject": "邮件主题",
            "Import Email": "导入现有邮件 (EML / Raw)",
            "Add Tracking Image": "嵌入跟踪隐形像素",
            "Add Files": "添加附件",
            "Attachments": "附件列表",
            "Text": "纯文本",
            "HTML": "HTML 富文本",
            "Email Content:": "邮件原始内容 (Raw Source):",
            "Change Links to Point to Landing Page": "自动将所有链接替换为钓鱼页面链接",
            "No templates yet. Let's create one!": "暂无邮件模板，立即新建一个吧！",
            "Template added successfully!": "邮件模板添加成功！",
            "Template updated successfully!": "邮件模板更新成功！",
            "Template edited successfully!": "邮件模板修改成功！",
            "Template Deleted!": "邮件模板已删除！",
            "This template has been deleted!": "该邮件模板已成功删除！",
            "This will delete the template. This can't be undone!": "这将彻底删除该邮件模板，操作不可恢复！",
            "Error fetching templates": "获取邮件模板失败",

            // Landing Pages
            "New Page": "新建页面",
            "New Landing Page": "新建钓鱼页面",
            "Edit Landing Page": "编辑钓鱼页面",
            "Save Page": "保存页面",
            "Page name": "页面名称",
            "Import Site": "克隆外部网站",
            "Import": "导入",
            "Capture Submitted Data": "捕获表单提交数据",
            "Capture Passwords": "捕获明文密码",
            "Redirect to:": "跳转目标地址 (Redirect to):",
            "No pages created yet. Let's create one!": "暂无钓鱼页面，立即新建一个吧！",
            "Page added successfully!": "钓鱼页面添加成功！",
            "Page updated successfully!": "钓鱼页面更新成功！",
            "Page edited successfully!": "钓鱼页面修改成功！",
            "Landing Page Deleted!": "钓鱼页面已删除！",
            "This landing page has been deleted!": "该钓鱼页面已成功删除！",
            "This will delete the landing page. This can't be undone!": "这将彻底删除该钓鱼页面，操作不可恢复！",
            "Error fetching pages": "获取钓鱼页面失败",
            "No URL Specified!": "未指定目标 URL 网址！",
            "Warning: Credentials are currently not encrypted. This means that captured passwords are stored in the database as cleartext. Be careful with this!": "警告：捕获的凭据目前未加密存储，密码将以明文存入数据库。请遵守相关法律法规，谨慎使用！",

            // Sending Profiles
            "New Profile": "新建配置",
            "New Sending Profile": "新建发信配置",
            "Edit Profile": "编辑发信配置",
            "Save Profile": "保存配置",
            "Profile name": "配置名称",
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
            "Profile added successfully!": "发信配置添加成功！",
            "Profile updated successfully!": "发信配置更新成功！",
            "Profile edited successfully!": "发信配置修改成功！",
            "Profile Deleted!": "发信配置已删除！",
            "This profile has been deleted!": "该发信配置已成功删除！",
            "This will delete the sending profile. This can't be undone!": "这将彻底删除该发信配置，操作不可恢复！",
            "Error fetching profiles": "获取发信配置失败",

            // Settings
            "Settings": "系统与账户设置",
            "UI Settings": "界面外观设置",
            "Reporting Settings": "举报邮箱联动设置 (IMAP)",
            "API Key:": "API 访问密钥:",
            "Show campaign results map": "在战役结果中显示 IP 地理分布地图",
            "Enable Email Account Monitoring": "启用 IMAP 钓鱼举报监控",
            "Monitor an IMAP account for emails reported by users.": "监控 IMAP 邮箱以捕获被用户举报的邮件。",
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
            "Settings Updated Successfully": "设置已成功更新！",
            "Gophish version": "Gophish 系统版本",
            "Leave blank for default of INBOX.": "留空则默认监控 INBOX (收件箱)",
            "Leave blank for default of every 60 seconds.": "留空则默认为每 60 秒轮询一次",
            "e.g. widgets.com. Leave blank for all domains.": "例如 company.com，留空则匹配所有域名",
            "Checking...": "正在检测连接状态...",
            "No IMAP Host specified": "未指定 IMAP 主机地址！",
            "No IMAP Port specified": "未指定 IMAP 端口号！",
            "Invalid IMAP Port": "IMAP 端口号无效 (需在 1-65535 之间)！",
            "Successfully updated IMAP settings.": "IMAP 监控配置已成功更新！",
            "Unable to update IMAP settings.": "更新 IMAP 监控配置失败！",
            "Connected to IMAP server successfully!": "成功连接到 IMAP 服务器！",
            "Unable to connect to IMAP server.": "无法连接到 IMAP 服务器，请检查网络或配置！",
            "New passwords do not match": "两次输入的新密码不一致！",
            "New password must be at least 8 characters long": "新密码长度至少需要 8 个字符！",
            "Please fill out all fields": "请填写所有必填字段！",

            // Users
            "New User": "新建用户",
            "Edit User": "编辑用户",
            "User added successfully!": "用户添加成功！",
            "User updated successfully!": "用户更新成功！",
            "User Deleted!": "用户已删除！",
            "This user has been deleted!": "该用户已成功删除！",
            "Require the user to set a new password": "强制用户在首次登录时修改密码",
            "Account Locked": "锁定该账户 (禁止登录)",
            "Error fetching user": "获取用户详情失败",
            "Error fetching users": "获取用户列表失败",
            "Passwords must match.": "两次输入的密码不一致！",
            "Unable to Delete User": "无法删除该用户",
            "cannot be deleted.": "账户无法被删除。",
            "The user account": "用户账户",
            "Swap User": "确认切换",
            "Home": "返回主页",
            "Success!": "操作成功！",
            "You will be logged out of your account and logged in as": "您将退出当前账户并切换登录为",
            "Successfully changed to user": "已成功切换至用户",
            "Failed to change to user": "切换用户失败",

            // Webhooks
            "New Webhook": "新建 Webhook",
            "Edit Webhook": "编辑 Webhook",
            "Add or Edit Webhook": "添加或编辑 Webhook",
            "Title": "标题 / 备注",
            "Url": "推送目标 URL",
            "Modify System": "系统管理权限",
            "Ping": "连通测试 (Ping)",
            "Ping Sent!": "Ping 探测请求已发送！",
            "Webhook added successfully!": "Webhook 添加成功！",
            "Webhook updated successfully!": "Webhook 更新成功！",
            "Webhook Deleted!": "Webhook 已删除！",
            "This webhook has been deleted!": "该 Webhook 已成功删除！",
            "This will delete the webhook. This can't be undone!": "这将彻底删除该 Webhook，操作不可恢复！",
            "Error fetching webhook": "获取 Webhook 详情失败",
            "Error fetching webhooks": "获取 Webhook 列表失败",

            // Campaigns general
            "Recent Campaigns": "近期战役",
            "View All": "查看全部",
            "View Results": "查看结果详情",
            "No campaigns created yet. Let's create one!": "暂无创建的战役，立即新建一个吧！",
            "Phishing Success Overview": "钓鱼演练综合成效走势",
            "% of Success": "中招率 (%)",
            "Are you sure?": "您确定要继续吗？",
            "This will delete the campaign. This can't be undone!": "这将彻底删除该战役，操作不可恢复！",
            "Delete Campaign": "删除战役",
            "Campaign Deleted!": "战役已删除！",
            "This campaign has been deleted!": "该钓鱼战役已成功删除！",
            "Gophish will stop processing events for this campaign": "Gophish 将停止处理此战役的后续事件",
            "Complete Campaign": "完成战役",
            "Campaign Completed!": "战役已结束！",
            "This campaign has been completed!": "该钓鱼战役已被成功标记为完成！",
            "Campaign Scheduled!": "战役已启动！",
            "This campaign has been scheduled for launch!": "该钓鱼战役已加入计划并准备启动！",
            "This will schedule the campaign to be launched.": "此操作将计划并启动钓鱼战役。",
            "Error fetching campaigns": "获取战役列表失败",
            "No groups found!": "暂未找到任何用户组，请先创建用户组！",
            "No templates found!": "暂未找到任何邮件模板，请先创建邮件模板！",
            "No pages found!": "暂未找到任何钓鱼页面，请先创建钓鱼页面！",
            "No profiles found!": "暂未找到任何发信配置，请先创建发信配置！",
            "Select Groups": "请选择目标用户组",
            "Select an Email Template": "请选择邮件模板",
            "Select a Template": "请选择邮件模板",
            "Select a Landing Page": "请选择钓鱼页面",
            "Select a Sending Profile": "请选择发信配置",
            "Copy of ": "副本 - ",

            // Stats Tooltips
            "Scheduled to start: ": "计划启动时间: ",
            "Launch Date: ": "启动时间: ",
            "Number of recipients: ": "接收人数: ",
            "Emails opened: ": "已读邮件: ",
            "Emails clicked: ": "点击链接: ",
            "Submitted Credentials: ": "提交凭据: ",
            "Errors : ": "发送错误: ",
            "Reported : ": "已举报: ",

            // Password strength
            "Very Weak": "极弱",
            "Weak": "弱",
            "Good": "良好",
            "Very Good": "极强",

            // Tooltips
            "Supports CSV files": "支持导入 .csv 或 .txt 用户清单文件",
            "Location of Gophish listener (must be reachable by targets!)": "Gophish 钓鱼服务访问 URL (受害者必须能够访问此地址！)",
            "If specified, Gophish will send emails evenly between the campaign launch and this date.": "若设置此项，系统将在启动时间和截止时间之间匀速平滑发信，防止触发防垃圾拦截。",
            "If the landing page contains a form, submitted input (except passwords!) will be captured.": "如果钓鱼页面包含表单，受害者提交的表单内容（除密码外）将被记录捕获。",
            "This option lets you redirect the user to a page after credentials are submitted.": "当受害者提交数据后，页面将自动重定向跳转到指定的真实/目标网站。",
            "This sender is shown to the user by most email clients. Defaults to the SMTP From as defined in the Sending Profile.": "绝大多数邮件客户端向收件人展示的发件人地址。默认使用发信配置中的 SMTP From。",
            "Set this to an email address from your sending domain to bypass SPF-checks. You can set the Envelope Sender in Email Templates. The Envelope Sender is shown to the user.": "设置为你的发信域真实邮箱以通过 SPF 校验。也可以在邮件模板中设置 Envelope Sender。",
            "Ignore common certificate errors such as self-signed certs (exposes you to MiTM attacks - use carefully!)": "忽略常见的 SSL 证书错误（如自签名证书）。",
            "How often to check for new emails. 30 seconds minimum.": "检查新举报邮件的频率，最少 30 秒。",
            "Only check emails reported from the supplied domain.": "仅检查来自指定域名的举报邮件。",
            "Delete campaign emails after they've been reported.": "在钓鱼邮件被举报并记录后，自动将其从邮箱中删除。",
            "Data is sent only to the active webhooks": "事件触发时，数据仅会推送至已启用的 Webhook。",

            // Enterprise Commercial Edition UI
            "Enterprise": "企业版",
            "Skip to content": "跳至正文",
            "Appearance": "界面主题",
            "System Theme": "跟随系统",
            "Light Theme": "浅色商务",
            "Dark Theme": "深色专业",
            "Overview": "运营总览",
            "Simulation Assets": "演练资产库",
            "Configuration": "系统与合规",
            "Audit Logs": "安全审计日志",
            "Security Awareness & Phishing Simulation Console": "企业级安全意识演练与防钓鱼评估平台",
            "Set a strong password of at least 8 characters to secure your workspace": "请设置至少 8 位的高强度密码以保障工作台安全",
            "Configure a sending profile, prepare an email template and target group, then launch your first security awareness simulation.": "先配置一个发信通道，准备好邮件模板和目标用户组，即可发起您的首次安全意识模拟演练。",
            "Total Campaigns": "演练战役总数",
            "Executive Report": "安全评估报告",
            "Preview & Print PDF": "在线预览 / 打印 PDF",
            "Download HTML Report": "下载 HTML 评估报告",
            "Export JSON Report": "导出 JSON 数据报告",
            "Diagnose SMTP & DNS": "连通性与 SPF/DMARC 诊断",
            "Running SMTP & DNS diagnostics...": "正在检测 SMTP 握手及域名 SPF/DMARC 记录...",
            "SMTP Handshake & Auth": "SMTP 连通性与认证握手",
            "DNS MX Record": "域名 MX 邮件交换记录",
            "DNS SPF Record": "域名 SPF 发信授权记录",
            "DNS DMARC Record": "域名 DMARC 防伪造策略",
            "System Status": "系统运行状态",
            "Uptime": "运行时长",
            "Memory Usage": "内存占用",
            "Database Health": "数据库状态",
            "Platform Inventory": "平台资产统计",
            "Healthy": "运行正常",
            "Degraded": "状态异常",
            "Connected": "连接正常",
            "Disconnected": "连接断开",
            "Total Events": "审计事件总数",
            "Authentication Events": "登录与认证事件",
            "Campaign Actions": "战役操作记录",
            "User & Key Changes": "用户与密钥变更",
            "Action": "操作类型",
            "All Actions": "全部操作",
            "Filter": "筛选",
            "Time": "时间",
            "Resource": "目标资源",
            "IP Address": "来源 IP",
            "No audit records found.": "暂无符合条件的审计日志记录。",
            "Administrative logins, user management, API key rotations, and campaign operations are recorded here automatically.": "管理员登录、账号权限变更、API 密钥重置以及演练战役的创建/结束/删除操作均会自动记录在此。",
            "Error fetching audit logs": "获取审计日志失败",
            "Error exporting audit logs": "导出审计日志失败",
            "Authentication & OpenAPI Spec": "认证方式与 OpenAPI 3.0 规范",
            "Use Bearer Token authentication for all REST API requests.": "所有 REST API 接口均使用 Header Bearer Token 鉴权，支持离线查看与在线联调。",
            "Download OpenAPI JSON": "下载 OpenAPI JSON",
            "Description": "接口说明",
            "Try": "在线测试",
            "Error loading OpenAPI specification": "加载 OpenAPI 规范失败",
            "login_success": "登录成功",
            "login_failed": "登录失败",
            "logout": "安全退出",
            "password_changed": "修改密码",
            "password_reset": "首次重置密码",
            "api_key_reset": "重置 API 密钥",
            "campaign_created": "发起演练战役",
            "campaign_completed": "结束演练战役",
            "campaign_deleted": "删除演练战役",
            "user_created": "创建用户",
            "user_updated": "更新用户",
            "user_deleted": "删除用户",
            "user_impersonated": "切换用户身份",
            "Edit Profile": "编辑配置",
            "Copy Profile": "复制配置",
            "Delete Profile": "删除配置",
            "Edit Template": "编辑模板",
            "Copy Template": "复制模板",
            "Delete Template": "删除模板",
            "Edit Page": "编辑页面",
            "Copy Page": "复制页面",
            "Delete Page": "删除页面",
            "Sending Profile Deleted!": "发信配置已删除！",
            "This sending profile has been deleted!": "该发信配置已被永久删除。",
            "Webhook Deleted!": "Webhook 已删除！",
            "The webhook has been deleted!": "该 Webhook 已被永久删除。",
            "No Content Specified!": "请先输入邮件原始内容！",
            "Testing...": "正在测试...",
            "More Info": "查看详情",
            "An unexpected error occurred.": "发生意外错误，请稍后重试。",
            "Pass": "通过",
            "Warning": "警告",
            "Failed": "失败",
            "Queued emails": "待发送邮件",
            "Total targets": "覆盖目标人数"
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
            this.setupMomentLocale();
            this.setupDataTablesDefaults();
            this.setupCKEditorDefaults();
            this.setupSwalDefaults();
            this.setupGlobalObservers();
        },

        setupMomentLocale: function () {
            if (typeof moment !== 'undefined') {
                moment.locale(this.currentLang === 'zh_CN' ? 'zh-cn' : 'en');
            }
        },

        setupCKEditorDefaults: function () {
            if (typeof CKEDITOR !== 'undefined') {
                CKEDITOR.config.language = this.currentLang === 'zh_CN' ? 'zh-cn' : 'en';
            }
        },

        setupSwalDefaults: function () {
            if (typeof Swal !== 'undefined' && Swal.mixin) {
                // Keep default confirm/cancel text aligned with current language
                var origFire = Swal.fire;
                var self = this;
                Swal.fire = function () {
                    var args = Array.prototype.slice.call(arguments);
                    if (args.length === 1 && typeof args[0] === 'object') {
                        var opts = args[0];
                        if (opts.showCancelButton && !opts.cancelButtonText) {
                            opts.cancelButtonText = self.t('Cancel');
                        }
                        if (opts.confirmButtonText) {
                            opts.confirmButtonText = self.t(opts.confirmButtonText);
                        }
                        if (opts.title) {
                            opts.title = self.t(opts.title);
                        }
                        if (opts.text) {
                            opts.text = self.t(opts.text);
                        }
                    } else if (args.length >= 2 && typeof args[0] === 'string' && typeof args[1] === 'string') {
                        args[0] = self.t(args[0]);
                        args[1] = self.t(args[1]);
                    }
                    return origFire.apply(Swal, args);
                };
            }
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
            if (!key) return key;
            var dict = translations[this.currentLang];
            if (dict && typeof dict[key] !== 'undefined') {
                return dict[key];
            }
            // Fallback: check trimmed key
            var trimmed = $.trim(key);
            if (dict && typeof dict[trimmed] !== 'undefined') {
                return dict[trimmed];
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
                if ($el.data('bs.tooltip')) {
                    $el.data('bs.tooltip').options.title = self.t(key);
                }
            });

            // 4. Automatic translation for common UI elements if zh_CN
            if (this.currentLang === 'zh_CN') {
                this.applyAutoTranslations(root);
            }
        },

        applyAutoTranslations: function (root) {
            var self = this;
            // Translate buttons and action links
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

            // Translate headings, labels, badges, and table headers
            root.find('h1, h2, h3, h4, h5, h6, label, th, .badge, .label').each(function () {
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
        },

        setupGlobalObservers: function () {
            var self = this;
            // Translate modal contents when shown
            $(document).on('shown.bs.modal', function (e) {
                self.translateDOM(e.target);
            });
            // Translate dataTables when drawn
            $(document).on('draw.dt', function (e, settings) {
                if (settings && settings.nTable) {
                    self.translateDOM(settings.nTable);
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
