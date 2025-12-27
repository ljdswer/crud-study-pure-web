"use strict";

const note_template = `
  <div class="note">
      <p class="note-title">Manager name</p>
        <to-be-replaced>
      <p class="note-action-text">Добавить карточку...</p>
  </div>
`;

const note_task_template = `
   <div class="note-task-container">
      <p class="note-task-text">
        <company-name>
      </p>
      <div class="note-task-controls">
          <img
              class="note-task-control note-task-control-left"
              src="/assets/left-arrow.svg"
              alt="Edit"
          />
          <img
              class="note-task-control note-task-control-right"
              src="/assets/right-arrow.svg"
              alt="Edit"
          />
          <img
              class="note-task-control note-task-control-edit"
              src="/assets/edit.svg"
              alt="Delete"
          />
          <img
              class="note-task-control note-task-control-delete"
              src="/assets/delete-button.svg"
              alt="Delete"
          />
      </div>
  </div>
`;

async function main() {
  // Request managers through the API
  let managers = await fetch("/api/v1/managers");
  managers = await managers.json();

  // Request companies for each manager
  for (const manager of managers) {
    let companies = await fetch(`/api/v1/companies4manager/${manager.id}`);
    companies = await companies.json();
    manager.companies = companies;
  }

  // Display managers and their companies
  for (const manager of managers) {
    console.log(`Manager: ${manager.name}`);
    for (const company of manager.companies) {
      console.log(`  Company: ${company.name}`);
    }
  }

  let inner = "";
  for (const manager of managers) {
    inner += note_template.replace("Manager name", manager.name);
    let companies = "";
    for (const company of manager.companies) {
      companies += note_task_template.replace("<company-name>", company.name);
    }
    inner = inner.replace("<to-be-replaced>", companies);
  }
  document.getElementsByTagName("main")[0].innerHTML += inner;
}

window.onload = main;
