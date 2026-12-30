/* ============================================================
   EBL AI CUSTOMER ASSISTANT
   ------------------------------------------------------------
   Custom EBL shell + native Botpress Webchat
   ============================================================ */

(function () {

    "use strict";


    console.log(
        "======================================"
    );

    console.log(
        "EBL AI CUSTOMER ASSISTANT"
    );

    console.log(
        "Custom UI starting..."
    );

    console.log(
        "======================================"
    );


    /* =========================================================
       DOM
       ========================================================= */

    const topicNav =
        document.getElementById("topicNav");

    const humanSupportButton =
        document.getElementById(
            "humanSupportButton"
        );

    const accountButton =
        document.getElementById(
            "accountButton"
        );

    const connectionOverlay =
        document.getElementById(
            "connectionOverlay"
        );

    const connectionStatus =
        document.getElementById(
            "connectionStatus"
        );

    const statusText =
        document.getElementById(
            "statusText"
        );


    /* =========================================================
       STATE
       ========================================================= */

    let botpressReady = false;

    let botpressListenersAttached = false;

    let pendingMessage = null;


    /* =========================================================
       BOTpress AVAILABLE?
       ========================================================= */

    function isBotpressAvailable() {

        return (
            window.botpress &&
            typeof window.botpress.sendMessage === "function"
        );

    }


    /* =========================================================
       UPDATE CONNECTION UI
       ========================================================= */

    function setConnected() {

        botpressReady = true;


        if (connectionOverlay) {

            connectionOverlay.classList.add(
                "hidden"
            );

        }


        if (connectionStatus) {

            connectionStatus.style.background =
                "#f0faf4";

            connectionStatus.style.color =
                "#15803d";

        }


        if (statusText) {

            statusText.textContent =
                "Online";

        }


        console.log(
            "BOTPRESS READY"
        );

    }


    function setConnecting() {

        if (statusText) {

            statusText.textContent =
                "Connecting";

        }

    }


    /* =========================================================
       SEND MESSAGE TO BOTPRESS
       ========================================================= */

    async function sendToBotpress(text) {

        const message =
            String(text || "").trim();


        if (!message) {

            return false;

        }


        /*
         * Wait until Botpress has loaded.
         */

        if (!isBotpressAvailable()) {

            console.warn(
                "Botpress is not available yet."
            );

            pendingMessage = message;

            return false;

        }


        try {

            console.log(
                "Sending message to Botpress:",
                message
            );


            /*
             * IMPORTANT:
             *
             * Botpress itself renders the message
             * and receives/renders the response.
             *
             * We do NOT manually render anything.
             */

            await window.botpress.sendMessage(
                message
            );


            console.log(
                "Message successfully sent to Botpress."
            );


            return true;

        } catch (error) {

            console.error(
                "Botpress sendMessage() failed:",
                error
            );


            return false;

        }

    }


    /* =========================================================
       BOTpress LIFECYCLE EVENTS
       ========================================================= */

    function attachBotpressListeners() {

        if (
            !window.botpress ||
            typeof window.botpress.on !== "function"
        ) {

            return;

        }


        if (botpressListenersAttached) {

            return;

        }


        botpressListenersAttached = true;


        console.log(
            "Attaching Botpress lifecycle listeners..."
        );


        /* -----------------------------------------------------
           INITIALIZED
           ----------------------------------------------------- */

        window.botpress.on(
            "webchat:initialized",
            function () {

                console.log(
                    "BOTPRESS: webchat:initialized"
                );

            }
        );


        /* -----------------------------------------------------
           OPENED
           ----------------------------------------------------- */

        window.botpress.on(
            "webchat:opened",
            function () {

                console.log(
                    "BOTPRESS: webchat:opened"
                );

            }
        );


        /* -----------------------------------------------------
           READY
           ----------------------------------------------------- */

        window.botpress.on(
            "webchat:ready",
            function () {

                console.log(
                    "BOTPRESS: webchat:ready"
                );


                setConnected();


                /*
                 * Send any message that was clicked
                 * before Botpress became ready.
                 */

                if (pendingMessage) {

                    const message =
                        pendingMessage;

                    pendingMessage = null;


                    setTimeout(
                        function () {

                            sendToBotpress(
                                message
                            );

                        },
                        100
                    );

                }

            }
        );


        /* -----------------------------------------------------
           ERROR
           ----------------------------------------------------- */

        window.botpress.on(
            "error",
            function (error) {

                console.error(
                    "BOTPRESS ERROR:",
                    error
                );

            }
        );


        console.log(
            "All Botpress lifecycle listeners attached."
        );

    }


    /* =========================================================
       WAIT FOR BOTpress API
       ========================================================= */

    function waitForBotpress() {

        setConnecting();


        /*
         * If Botpress already exists, attach immediately.
         */

        if (isBotpressAvailable()) {

            attachBotpressListeners();


            /*
             * In the working configuration the API is
             * already available by this point.
             *
             * Treat it as usable.
             */

            setConnected();


            return;

        }


        let attempts = 0;

        const maxAttempts = 200;


        const interval =
            setInterval(
                function () {

                    attempts++;


                    if (isBotpressAvailable()) {

                        clearInterval(
                            interval
                        );


                        console.log(
                            "BOTPRESS API FOUND"
                        );


                        attachBotpressListeners();


                        setConnected();


                        return;

                    }


                    if (
                        attempts >=
                        maxAttempts
                    ) {

                        clearInterval(
                            interval
                        );


                        console.error(
                            "Botpress failed to load."
                        );


                        if (statusText) {

                            statusText.textContent =
                                "Unavailable";

                        }


                        return;

                    }

                },
                100
            );

    }


    /* =========================================================
       SIDEBAR PROMPTS
       ========================================================= */

    const topicPrompts = {

        accounts:
            "I want information about EBL accounts. What types of accounts are available and how can I open an account?",


        loans:
            "I want information about EBL loans. What loan products are available and what are their current rates?",


        cards:
            "I want information about EBL cards. What types of debit and credit cards are available?",


        branches:
            "Where can I find EBL branches and ATMs? How can I locate the nearest one?",


        digital:
            "Tell me about EBL digital banking services and how I can use them.",


        security:
            "What should I do if I suspect fraud or notice suspicious activity involving my EBL account?"

    };


    /* =========================================================
       SIDEBAR CLICK
       ========================================================= */

    if (topicNav) {

        topicNav.addEventListener(
            "click",
            function (event) {

                const button =
                    event.target.closest(
                        ".nav-item"
                    );


                if (!button) {

                    return;

                }


                /*
                 * Active state
                 */

                topicNav
                    .querySelectorAll(
                        ".nav-item"
                    )
                    .forEach(
                        function (item) {

                            item.classList.remove(
                                "active"
                            );

                        }
                    );


                button.classList.add(
                    "active"
                );


                /*
                 * Determine topic
                 */

                const topic =
                    button.dataset.topic;


                const prompt =
                    topicPrompts[topic];


                if (!prompt) {

                    return;

                }


                /*
                 * Send to Botpress.
                 */

                sendToBotpress(
                    prompt
                );

            }
        );

    }


    /* =========================================================
       HUMAN SUPPORT
       ========================================================= */

    if (humanSupportButton) {

        humanSupportButton.addEventListener(
            "click",
            function () {

                sendToBotpress(
                    "I would like to speak with a human representative. How can I contact EBL customer support?"
                );

            }
        );

    }


    /* =========================================================
       OPEN ACCOUNT
       ========================================================= */

    if (accountButton) {

        accountButton.addEventListener(
            "click",
            function () {

                sendToBotpress(
                    "How can I open an EBL bank account? Please explain the available options and requirements."
                );

            }
        );

    }


    /* =========================================================
       START
       ========================================================= */

    waitForBotpress();


})();