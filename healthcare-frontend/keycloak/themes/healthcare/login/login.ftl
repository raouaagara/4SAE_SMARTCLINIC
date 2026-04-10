<#import "template.ftl" as layout>
<@layout.registrationLayout displayMessage=!messagesPerField.existsError('username','password') displayInfo=realm.password && realm.registrationAllowed && !registrationDisabled??; section>
    <#if section = "header">
        HealthCare
    <#elseif section = "form">
        <div id="kc-form">
            <div id="kc-form-wrapper">

                <div style="text-align:center; margin-bottom:28px;">
                    <div style="display:inline-flex; align-items:center; justify-content:center; width:58px; height:58px; background:#e8f4fd; border-radius:14px; margin-bottom:14px;">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 2L4 6V12C4 16.42 7.5 20.56 12 22C16.5 20.56 20 16.42 20 12V6L12 2Z" fill="#1a73c8" opacity="0.15"/>
                            <path d="M12 2L4 6V12C4 16.42 7.5 20.56 12 22C16.5 20.56 20 16.42 20 12V6L12 2Z" stroke="#1a73c8" stroke-width="1.5"/>
                            <path d="M11 9H13V11H15V13H13V15H11V13H9V11H11V9Z" fill="#1a73c8"/>
                        </svg>
                    </div>
                    <h1 style="font-family:'DM Serif Display',serif; font-size:22px; color:#0a2540; font-weight:400; margin-bottom:4px;">HealthCare</h1>
                    <p style="font-size:13px; color:#6b8299; margin:0;">Système de Gestion Médicale</p>
                </div>

                <div style="height:1px; background:#edf2f7; margin-bottom:24px;"></div>

                <#if messagesPerField.existsError('username','password')>
                    <div style="background:#fff5f5; border:1px solid #fed7d7; border-radius:8px; padding:10px 14px; color:#c53030; font-size:13px; margin-bottom:16px;">
                        ${kcSanitize(messagesPerField.getFirstError('username','password'))?no_esc}
                    </div>
                </#if>

                <form id="kc-form-login" action="${url.loginAction}" method="post">

                    <div style="margin-bottom:16px;">
                        <label for="username" style="display:block; font-size:11.5px; font-weight:500; color:#4a6080; text-transform:uppercase; letter-spacing:0.7px; margin-bottom:7px;">
                            <#if !realm.loginWithEmailAllowed>Identifiant
                            <#elseif !realm.registrationEmailAsUsername>Identifiant ou email
                            <#else>Email</#if>
                        </label>
                        <div style="position:relative;">
                            <span style="position:absolute; left:13px; top:50%; transform:translateY(-50%); color:#94a3b8; pointer-events:none;">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                                    <circle cx="12" cy="7" r="4"/>
                                </svg>
                            </span>
                            <input tabindex="1" id="username" name="username" type="text"
                                   value="${(login.username!'')}"
                                   autocomplete="off"
                                   placeholder="nom@hopital.tn"
                                   style="width:100%; height:46px; border:1.5px solid #dde6f0; border-radius:10px; padding:0 14px 0 40px; font-size:14px; font-family:'DM Sans',sans-serif; color:#0a2540; background:#f8fafc; outline:none; box-shadow:none; box-sizing:border-box;"
                                   onfocus="this.style.borderColor='#1a73c8'; this.style.background='#fff';"
                                   onblur="this.style.borderColor='#dde6f0'; this.style.background='#f8fafc';"
                            />
                        </div>
                    </div>

                    <div style="margin-bottom:8px;">
                        <label for="password" style="display:block; font-size:11.5px; font-weight:500; color:#4a6080; text-transform:uppercase; letter-spacing:0.7px; margin-bottom:7px;">
                            Mot de passe
                        </label>
                        <div style="position:relative;">
                            <span style="position:absolute; left:13px; top:50%; transform:translateY(-50%); color:#94a3b8; pointer-events:none;">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                                </svg>
                            </span>
                            <input tabindex="2" id="password" name="password" type="password"
                                   autocomplete="off"
                                   placeholder="••••••••"
                                   style="width:100%; height:46px; border:1.5px solid #dde6f0; border-radius:10px; padding:0 42px 0 40px; font-size:14px; font-family:'DM Sans',sans-serif; color:#0a2540; background:#f8fafc; outline:none; box-shadow:none; box-sizing:border-box;"
                                   onfocus="this.style.borderColor='#1a73c8'; this.style.background='#fff';"
                                   onblur="this.style.borderColor='#dde6f0'; this.style.background='#f8fafc';"
                            />
                            <span onclick="togglePwd()" style="position:absolute; right:13px; top:50%; transform:translateY(-50%); color:#94a3b8; cursor:pointer;">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                    <circle cx="12" cy="12" r="3"/>
                                </svg>
                            </span>
                        </div>
                    </div>

                    <#if realm.resetPasswordAllowed>
                        <div style="text-align:right; margin-bottom:22px; margin-top:6px;">
                            <a tabindex="5" href="${url.loginResetCredentialsUrl}"
                               style="font-size:12.5px; color:#1a73c8; text-decoration:none; font-weight:500;">
                                Mot de passe oublié ?
                            </a>
                        </div>
                    </#if>

                    <input type="hidden" id="id-hidden-input" name="credentialId"
                           <#if auth.selectedCredential?has_content>value="${auth.selectedCredential}"</#if>/>

                    <input tabindex="4" type="submit" id="kc-login" name="login"
                           value="Se connecter"
                           style="width:100%; height:48px; background:#1a73c8; color:#fff; border:none; border-radius:10px; font-size:15px; font-weight:600; font-family:'DM Sans',sans-serif; cursor:pointer; letter-spacing:0.3px; box-shadow:0 4px 14px rgba(26,115,200,0.35); box-sizing:border-box;"
                           onmouseover="this.style.background='#1557a0';"
                           onmouseout="this.style.background='#1a73c8';"
                    />

                    <div style="text-align:center; margin-top:20px; font-size:11.5px; color:#94a3b8; display:flex; align-items:center; justify-content:center; gap:6px;">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="11" width="18" height="11" rx="2"/>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                        </svg>
                        Sécurisé par Keycloak &middot; Realm : <strong style="color:#1a73c8;">healthcare</strong>
                    </div>

                </form>
            </div>
        </div>

        <script>
            function togglePwd() {
                var pwd = document.getElementById('password');
                pwd.type = pwd.type === 'password' ? 'text' : 'password';
            }
        </script>
    </#if>
</@layout.registrationLayout>
