/**
 * angnative_host_ffi.h — C ABI for the AngNative Rust Host Engine.
 *
 * Exposes the stable C entry points declared in crates/angnative-host-ffi/src/ffi.rs.
 * Consumed by iOS (Swift / Objective-C) and other platform shells.
 */

#ifndef ANGNATIVE_HOST_FFI_H
#define ANGNATIVE_HOST_FFI_H

#include <stdint.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

/** Opaque handle to the AngNative Rust host engine. */
typedef void* AngNativeHost;

/* Function pointer types for ViewFactory callbacks */
typedef void* (*CreateViewCb)(uint64_t node_id, const char* node_type, void* user_data);
typedef void (*SetFrameCb)(void* view_handle, float x, float y, float width, float height, void* user_data);
typedef void (*SetPropsCb)(void* view_handle, const char* props_json, void* user_data);
typedef void (*SetTextCb)(void* view_handle, const char* text, void* user_data);
typedef void (*AppendChildCb)(void* parent_handle, void* child_handle, void* user_data);
typedef void (*InsertChildCb)(void* parent_handle, void* child_handle, uint32_t index, void* user_data);
typedef void (*RemoveChildCb)(void* parent_handle, void* child_handle, void* user_data);
typedef void (*DestroyViewCb)(void* view_handle, void* user_data);

/**
 * Creates a new AngNative host instance.
 * Returns non-null pointer on success, NULL on failure.
 */
AngNativeHost angnative_host_create(void);

/**
 * Destroys a host instance and frees all associated memory.
 * Safe to call with NULL.
 */
void angnative_host_destroy(AngNativeHost handle);

/**
 * Frees a C string allocated by the Rust host FFI.
 * Safe to call with NULL.
 */
void angnative_host_free_string(char* ptr);

/**
 * Returns JSON error message of the last failure, or {"ok":true} if none.
 * Caller must free returned pointer with angnative_host_free_string.
 */
char* angnative_host_last_error(AngNativeHost handle);

/**
 * Registers ViewFactory callback functions for native UI creation.
 * Returns 0 on success, non-zero on error.
 */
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
);

/**
 * Dispatches a JSON command batch to the Rust host engine.
 * batch_json: UTF-8 JSON matching CommandBatch protocol.
 * out_len: optional output pointer for response length.
 * Returns: newly allocated JSON string with platform ops.
 * Caller must free with angnative_host_free_string.
 */
char* angnative_host_process_batch(
    AngNativeHost handle,
    const char* batch_json,
    uint32_t* out_len
);

/**
 * Runs Flexbox/Grid layout using Taffy and returns geometry rects as JSON.
 * Caller must free with angnative_host_free_string.
 */
char* angnative_host_run_layout(
    AngNativeHost handle,
    const char* request_json,
    uint32_t* out_len
);

/**
 * Returns the total number of live nodes in the shadow tree.
 */
uint32_t angnative_host_node_count(AngNativeHost handle);

/**
 * Serializes the full shadow tree snapshot as JSON.
 * Caller must free with angnative_host_free_string.
 */
char* angnative_host_snapshot(AngNativeHost handle);

/**
 * Utility function to validate JSON.
 */
char* angnative_host_parse_json(const char* json);

#ifdef __cplusplus
}
#endif

#endif /* ANGNATIVE_HOST_FFI_H */
