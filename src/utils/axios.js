// import axios from 'axios'
// import {Component} from 'react'
// import {BASE_URL} from './url' 
// import { getToken, removeToken } from './token'

// axios.defaults.baseURL = BASE_URL

// // 添加请求拦截器
// axios.interceptors.request.use(function (config) {
//     const token = getToken()
//     if (token) {
//         config.headers.Authorization = token
//     }

//     // 在发送请求之前做些什么
//     return config
// }, function (error) {
//     // 对请求错误做些什么
//     return Promise.reject(error);
// })

// // 添加响应拦截器
// axios.interceptors.response.use(function (response) {
//     if (response.data.status === 400) {
//         removeToken()
//     }
//     // 对响应数据做点什么
//     return response;
// }, function (error) {
// // 对响应错误做点什么
// return Promise.reject(error);
// });

// // 把axios的实例挂载到React组件的原型上
// Component.prototype.axios = axios

// export { axios }
import axios from 'axios'
import { BASE_URL } from './url'
import { getToken, removeToken } from './token'
//不需要直接优化全局axios，最好创建实例
const instance = axios.create({
  baseURL: BASE_URL,//基础路由配置
  timeout: 10000//相应持续的时间
})
//不污染全局axios
//后面如果项目里有多个服务地址，更方便扩展
//更符合企业写法

// 请求拦截器
// 在请求拦截器中每次发请求前会自动带上token
// 这样在页面里不用每次手动写请求头了
instance.interceptors.request.use(
  config => {
    const token = getToken()

    if (token) {
      config.headers.Authorization = token
    }

    return config
  },
  error => Promise.reject(error)
)

// 响应拦截器
// 在响应拦截器中可以进行网络异常的统一处理
// 包括请求超时、断网、服务器500、404
// 在响应拦截器中将成功和失败分开
instance.interceptors.response.use(
  response => {
    const { status, description } = response.data

    if (status === 200) {
      return response.data
    }

    if (status === 400) {
      removeToken()
      return Promise.reject(new Error('登录失效，请重新登录'))
    }

    return Promise.reject(new Error(description || '请求失败'))
  },
  error => {
    let message = '请求失败，请稍后重试'

    if (error.response) {
      switch (error.response.status) {
        case 401:
          removeToken()
          message = '未登录或登录已过期'
          break
        case 403:
          message = '拒绝访问'
          break
        case 404:
          message = '请求地址不存在'
          break
        case 500:
          message = '服务器异常'
          break
        default:
          message = '网络异常'
      }
    } else if (error.request) {
      message = '网络连接失败，请检查网络'
    }

    return Promise.reject(new Error(message))
  }
)

export default instance
