
const $ = (id) => document.getElementById(id);

const STORAGE_KEY = "apexbot_chats_v1";

let chats = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let activeId = chats[0]?.id || null;
let attachments = [];

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  renderChatList();
}

function current() {
  return chats.find(chat => chat.id === activeId);
}

function newChat() {
  const chat = {
    id: crypto.randomUUID(),
    title: "New chat",
    messages: [],
    updated: Date.now()
  };

  chats.unshift(chat);
  activeId = chat.id;

  save();
  renderMessages();

  $("prompt").focus();
}

function renderChatList() {
  const query = $("searchChats").value.toLowerCase();

  $("chatList").innerHTML = "";

  chats
    .filter(chat => chat.title.toLowerCase().includes(query))
    .forEach(chat => {
      const button = document.createElement("button");

      button.className =
        "chat-item" + (chat.id === activeId ? " active" : "");

      button.textContent = chat.title;

      button.onclick = () => {
        activeId = chat.id;
        renderChatList();
        renderMessages();
        $("sidebar").classList.remove("open");
      };

      $("chatList").appendChild(button);
    });
}

function addMessage(role, text) {
  const chat = current();

  if (!chat) return;

  chat.messages.push({
    role,
    text,
    created: Date.now()
  });

  if (role === "user" && chat.title === "New chat") {
    chat.title =
      text.slice(0, 34) + (text.length > 34 ? "…" : "");
  }

  chat.updated = Date.now();

  save();
  renderMessages();
}

function renderMessages() {
  const chat = current();

  $("welcome").hidden = !!(chat && chat.messages.length);
  $("messages").innerHTML = "";

  if (!chat) return;

  chat.messages.forEach(message => {
    const wrapper = document.createElement("div");
    wrapper.className = "message " + message.role;

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = message.role === "user" ? "Y" : "A";

    const content = document.createElement("div");
    content.className = "message-body";

    const role = document.createElement("div");
    role.className = "message-role";
    role.textContent =
      message.role === "user" ? "You" : "ApexBot";

    const body = document.createElement("div");
    body.textContent = message.text;

    content.append(role, body);

    if (message.role === "assistant") {
      const actions = document.createElement("div");
      actions.className = "message-actions";

      const copy = document.createElement("button");
      copy.textContent = "Copy";

      copy.onclick = () => {
        navigator.clipboard?.writeText(message.text);
      };

      actions.append(copy);
      content.append(actions);
    }

    wrapper.append(avatar, content);
    $("messages").appendChild(wrapper);
  });

  $("conversation").scrollTop =
    $("conversation").scrollHeight;
}

async function askServer(prompt) {
  const mode = $("mode").value;

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: prompt,
        mode,
        history: current()?.messages || []
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "The server could not answer.");
    }

    return data.reply;

  } catch (error) {
    return (
      "ApexBot's chat server is not connected yet. " +
      "Your message has been saved on this device.\n\n" +
      "To enable real AI replies, the app needs its server " +
      "to be running and connected to an AI service.\n\n" +
      "Technical message: " + error.message
    );
  }
}

async function send(text) {
  const prompt = text.trim();

  if (!prompt) return;

  if (!current()) {
    newChat();
  }

  const attached = attachments.length
    ? "\n[Attached: " + attachments.map(a => a.name).join(", ") + "]"
    : "";

  addMessage("user", prompt + attached);

  $("prompt").value = "";
  $("prompt").style.height = "auto";

  attachments = [];
  renderAttachments();

  $("sendButton").disabled = true;

  const thinking = {
    role: "assistant",
    text: "Thinking…",
    created: Date.now()
  };

  current().messages.push(thinking);
  renderMessages();

  const reply = await askServer(prompt);

  const chat = current();
  const lastMessage = chat.messages[chat.messages.length - 1];

  lastMessage.text = reply;

  save();
  renderMessages();

  $("sendButton").disabled = false;
}

function renderAttachments() {
  $("attachmentList").innerHTML = "";

  attachments.forEach(file => {
    const chip = document.createElement("span");

    chip.className = "attachment-chip";
    chip.textContent = "📎 " + file.name;

    $("attachmentList").appendChild(chip);
  });
}

$("chatForm").addEventListener("submit", event => {
  event.preventDefault();
  send($("prompt").value);
});

$("newChat").onclick = newChat;

$("searchChats").oninput = renderChatList;

$("attachButton").onclick = () => {
  $("fileInput").click();
};

$("fileInput").onchange = event => {
  attachments.push(
    ...Array.from(event.target.files).map(file => ({
      name: file.name,
      type: file.type
    }))
  );

  renderAttachments();
  event.target.value = "";
};

$("prompt").addEventListener("input", event => {
  event.target.style.height = "auto";

  event.target.style.height =
    Math.min(event.target.scrollHeight, 180) + "px";
});

document.querySelectorAll(".suggestion").forEach(button => {
  button.onclick = () => send(button.textContent);
});

$("menuButton").onclick = () => {
  $("sidebar").classList.toggle("open");
};

$("settingsButton").onclick = () => {
  $("settingsDialog").showModal();
};

$("saveSettings").onclick = () => {
  localStorage.setItem("apexbot_name", $("userName").value);
};

$("userName").value =
  localStorage.getItem("apexbot_name") || "";

$("micButton").onclick = () => {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert(
      "Voice typing is not supported in this browser. " +
      "Try using dictation from your keyboard."
    );
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = "en-IN";

  recognition.onresult = event => {
    $("prompt").value +=
      event.results[0][0].transcript;
  };

  recognition.start();
};

if (!chats.length) {
  newChat();
} else {
  renderChatList();
  renderMessages();
}
