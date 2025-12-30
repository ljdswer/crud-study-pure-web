"use strict";

let managers;

const note_template = `
  <div class="note" manager-id="<id>" ondrop="changeManagerForCompany(event)" ondragover="event.preventDefault()">
      <div class="note-title-bar">
        <p class="note-title">Manager name</p>
        <img
            class="note-remove-icon"
            src="/assets/delete-button.svg"
            alt="Delete"
            manager-id="<id>"
            onclick="deleteManager(event)"
        />
      </div>
        <to-be-replaced>
      <p class="note-action-text" manager-id="<id>" onclick="showAddCompanyPopup(event)">Добавить компанию...</p>
  </div>
`;

const note_task_template = `
   <div class="note-task-container" draggable="true" ondragstart="event.dataTransfer.setData('text/plain', event.target.getAttribute('company-id'))" company-id="<id>">
      <p class="note-task-text">
        <company-name>
      </p>
      <div class="note-task-controls">
          <img
              class="note-task-control note-task-control-edit"
              src="/assets/edit.svg"
              alt="Edit"
              company-id="<id>"
          />
          <img
              class="note-task-control note-task-control-delete"
              src="/assets/delete-button.svg"
              alt="Delete"
              company-id="<id>"
              onclick="deleteCompany(event)"
          />
      </div>
  </div>
`;

function onError(err) {
  alert("Невозможно выполнить");
}

function closePopup(event) {
  if (event && !event.target.matches("#popup-overlay")) {
    return;
  }

  const popup = document.getElementById("popup-overlay");
  popup.style.visibility = "hidden";

  for (const popup_contents of document.getElementsByClassName(
    "popup-contents",
  )) {
    popup_contents.style.display = "none";
  }
}

async function getProfileName(profile_id) {
  let response = await fetch(`/api/v1/profile/${profile_id}`);
  let profile = await response.json();
  return profile.name;
}

async function showAddCompanyPopup(event) {
  const manager_id = event.target.getAttribute("manager-id");
  const manager = managers.find((m) => m.id == manager_id);
  const profile_name = await getProfileName(manager.profile);
  const manager_name = manager.name;

  const popup = document.getElementById("popup-overlay");
  popup.style.visibility = "visible";
  const popup_content = document.getElementById("popup-create-company");
  popup_content.style.display = "block";
  const popup_create_company_profile = document.getElementById(
    "popup-create-company-profile",
  );
  popup_create_company_profile.value = profile_name;
  const popup_create_company_manager = document.getElementById(
    "popup-create-company-manager",
  );
  popup_create_company_manager.value = manager_name;
  const popup_create_manager_id = document.getElementById(
    "popup-create-company-manager-id",
  );
  popup_create_manager_id.value = manager.id;
}

async function showAddManagerPopup() {
  const popup = document.getElementById("popup-overlay");
  popup.style.visibility = "visible";
  const popup_content = document.getElementById("popup-create-manager");
  popup_content.style.display = "block";
  const popup_profile = document.getElementById("popup-create-manager-profile");
  popup_profile.innerHTML = "";

  const profiles = await getProfiles();

  for (const profile of profiles) {
    const option = document.createElement("option");
    option.value = profile.id;
    option.text = profile.name;
    popup_profile.appendChild(option);
  }
}

async function getProfiles() {
  const response = await fetch("/api/v1/profiles");
  const profiles = await response.json();
  return profiles;
}

async function createCompany(event) {
  event.preventDefault();
  const form = new FormData(
    document.getElementById("popup-create-company-form"),
  );
  const name = form.get("popup-create-company-name");
  const manager_id = form.get("popup-create-company-manager-id");

  const response = await fetch("/api/v1/company", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name,
      manager_id,
    }),
  });

  if (response.ok) {
    update();
    closePopup(null);
  }
}

async function createManager(event) {
  event.preventDefault();

  const form = new FormData(
    document.getElementById("popup-create-manager-form"),
  );
  const name = form.get("popup-create-manager-name");
  const profile = form.get("popup-create-manager-profile");

  const response = await fetch("/api/v1/manager", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name,
      profile,
    }),
  });

  if (response.ok) {
    update();
    closePopup(null);
  }
}

async function deleteCompany(event) {
  const id = event.target.getAttribute("company-id");
  const response = await fetch(`/api/v1/company/${id}`, {
    method: "DELETE",
  });

  if (response.ok) {
    update();
  }
}

async function deleteManager(event) {
  const id = event.target.getAttribute("manager-id");
  const response = await fetch(`/api/v1/manager/${id}`, {
    method: "DELETE",
  });

  if (response.ok) {
    update();
    try {
      await response.json();
    } catch (error) {
      onError(error);
    }
  }
}

async function changeManagerForCompany(event) {
  event.preventDefault();
  const manager_id = event.target.closest(".note").getAttribute("manager-id");
  const company_id = event.dataTransfer.getData("text/plain");

  // patch company
  const response = await fetch(`/api/v1/company/`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      company_id,
      manager_id,
    }),
  });

  if (response.ok) {
    update();
    try {
      await response.json();
    } catch (error) {
      onError(error);
    }
  }
}

async function update() {
  let response = await fetch("/api/v1/managers");
  managers = await response.json();

  for (const manager of managers) {
    let companies = await fetch(`/api/v1/companies4manager/${manager.id}`);
    companies = await companies.json();
    manager.companies = companies;
  }

  const main_element = document.getElementsByTagName("main")[0];

  let inner = "";
  for (const manager of managers) {
    inner += note_template.replace("Manager name", manager.name);
    let companies = "";
    for (const company of manager.companies) {
      companies += note_task_template
        .replace("<company-name>", company.name)
        .replaceAll("<id>", company.id);
    }
    inner = inner
      .replace("<to-be-replaced>", companies)
      .replaceAll("<id>", manager.id);
  }
  main_element.innerHTML = inner;
  main_element.innerHTML += `
    <p class="add-note-button" onclick="showAddManagerPopup()">
        Добавить менеджера
    </p>
  `;
}

window.onload = update;
