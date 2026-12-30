*** Settings ***
Resource    ../resources/session.resource

*** Test Cases ***
Customer Session
    Start Session
    Check Connection
    ${items}=    Create List
