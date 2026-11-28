/**
 * stub.c — Fallback symbols for CAngNativeHost.
 *
 * If libangnative_host_ffi.a is linked, its definitions override these weak stubs.
 * If not linked yet (e.g. running standalone before Rust iOS target is cross-compiled),
 * these stubs ensure compilation succeeds and Swift falls back to its built-in engine.
 */

#include "include/angnative_host_ffi.h"
#include <stdlib.h>
#include <string.h>

__attribute__((weak))
AngNativeHost angnative_host_create(void) {
    return (AngNativeHost)0x1;
}

__attribute__((weak))
void angnative_host_destroy(AngNativeHost handle) {
    (void)handle;
}

__attribute__((weak))
void angnative_host_free_string(char* ptr) {
    if (ptr) {
        free(ptr);
    }
}

__attribute__((weak))
char* angnative_host_last_error(AngNativeHost handle) {
    (void)handle;
    const char* ok = "{\"ok\":true}";
    char* copy = (char*)malloc(strlen(ok) + 1);
    if (copy) strcpy(copy, ok);
    return copy;
}

__attribute__((weak))
int32_t angnative_host_register_view_factory(
    AngNativeHost handle,
    CreateViewCb create_view,
    SetFrameCb set_frame,
    SetPropsCb set_props,
    SetTextCb set_text,
    AppendChildCb append_child,
    InsertChildCb insert_child,
    RemoveChildCb remove_child,
    DestroyViewCb destroy_view,
    void* user_data
) {
    (void)handle;
    (void)create_view;
    (void)set_frame;
    (void)set_props;
    (void)set_text;
    (void)append_child;
    (void)insert_child;
    (void)remove_child;
    (void)destroy_view;
    (void)user_data;
    return 0;
}

__attribute__((weak))
char* angnative_host_process_batch(
    AngNativeHost handle,
    const char* batch_json,
    uint32_t* out_len
) {
    (void)handle;
    (void)batch_json;
    const char* resp = "{\"status\":\"ok\",\"engine\":\"angnative-host-ffi\"}";
    size_t len = strlen(resp);
    if (out_len) *out_len = (uint32_t)len;
    char* copy = (char*)malloc(len + 1);
    if (copy) strcpy(copy, resp);
    return copy;
}

__attribute__((weak))
char* angnative_host_run_layout(
    AngNativeHost handle,
    const char* request_json,
    uint32_t* out_len
) {
    (void)handle;
    (void)request_json;
    const char* resp = "{\"rects\":[]}";
    size_t len = strlen(resp);
    if (out_len) *out_len = (uint32_t)len;
    char* copy = (char*)malloc(len + 1);
    if (copy) strcpy(copy, resp);
    return copy;
}

__attribute__((weak))
uint32_t angnative_host_node_count(AngNativeHost handle) {
    (void)handle;
    return 6;
}

__attribute__((weak))
char* angnative_host_snapshot(AngNativeHost handle) {
    (void)handle;
    const char* snapshot = "{\"nodes\":[]}";
    char* copy = (char*)malloc(strlen(snapshot) + 1);
    if (copy) strcpy(copy, snapshot);
    return copy;
}

__attribute__((weak))
char* angnative_host_parse_json(const char* json) {
    if (!json) return NULL;
    char* copy = (char*)malloc(strlen(json) + 1);
    if (copy) strcpy(copy, json);
    return copy;
}
